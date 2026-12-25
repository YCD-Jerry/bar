# 架构说明

## 1. 总览

```
微信小程序 ─┐
iOS/Android APP ─┼──HTTPS──▶  腾讯云 CLB/Nginx ──▶ NestJS 后端（可多实例）──▶ MySQL 8
H5 ─┘                                     │                         └──▶ Redis（验证码/限流/定时任务锁）
                                          ├──▶ 微信登录 / 微信支付（api.weixin.qq.com / api.mch.weixin.qq.com）
                                          ├──▶ 腾讯云 SMS
                                          └──▶ 腾讯云 COS + CDN（图片）
```

全部依赖都是国内服务，没有 Google、境外 CDN、境外字体。

## 2. 后端模块（server/src/modules）

| 模块 | 作用 |
|---|---|
| auth | 小程序 code 登录、短信验证码登录、刷新 token |
| users | 个人资料 |
| bars | 酒吧列表 / 详情、**酒鬼地图**（视野范围查询 + 每家正在招募的局数） |
| parties | C 端局列表/详情；B 端申请组局人、发局、看名单与回本进度、确认成局、取消局、收益 |
| orders | 报名占座、调起支付、支付回调、取消/退款、超时释放 |
| payments | 支付渠道抽象：`mock`（Demo）和 `wechat`（微信支付 APIv3），记录支付/退款流水 |
| settlements | 营销收入账本 |
| after-sales | 售后工单 |
| games | 小游戏分数与排行榜 |
| admin | 运营后台：用户、组局人审核、酒吧、局、订单、退款、售后、管理员任免、操作日志 |
| analytics | 埋点上报 `POST /track` + 数据统计 `GET /admin/stats/*` |
| tasks | 每分钟定时任务：超时订单、截止结算、活动结束解冻（Redis 锁防多实例重复） |

统一返回格式：`{ code: 0, data, message: 'ok' }`，失败时 `code` 非 0。所有金额单位为**分**。

## 3. 定价

组局人发局时自己报价，平台每人加收服务费，客人付两者之和，下单前能看到这两项。报价和服务费在发局时存到局上，之后改配置只影响新发的局。服务费按人还是按单收、收多少仍待定，目前按人收固定金额。默认值在 `.env` 配置：

| 变量 | 默认 | 含义 |
|---|---|---|
| PRICE_QUOTE_DEFAULT | 10000 | 默认报价，组局人可改 |
| PRICE_QUOTE_MAX | 200000 | 报价上限，防止输错 |
| PRICE_SERVICE_FEE | 3800 | 平台每人服务费 |
| ORGANIZER_FEE_PER_HEAD | 0 | B 端每人服务费（会议中的「10 元」方案，待定，改这里即可） |

每笔订单落库时把 `amount / organizerAmount / platformAmount` 固化下来，以后调价不影响历史账。

### 到店接人

发局时必填可选到店时间、集合点、电话或微信。集合点公开，联系方式只有付了款的本人能看，退款后收回。

1. 客人报名时选一个到店时间。没付款时再点报名，接着付同一笔订单。
2. 成局后，到店前 2 小时起可以点「我到了」，订单页出现二维码和 6 位数字。
3. 组局人在局管理页扫码或手输，先看到是哪位，再点确认。接到后码作废，订单记下时间和核验人。

动态码由订单号、时间和 `JWT_SECRET` 算出，不存库也不写日志（`orders/pickup.service.ts`）。核验只记录交接，不影响退款、售后和结算；退款中的订单不能核验。

以下参数规则待定，先用暂定值，在 `.env` 里改：

| 变量 | 暂定 | 含义 |
|---|---|---|
| ARRIVAL_CODE_TTL_SEC | 60 | 动态码多久换一次，上一个码在下一周期内仍有效 |
| ARRIVAL_EARLY_MIN | 120 | 到店时间前多久可以点「我到了」 |
| ARRIVAL_WAIT_HINT_MIN | 10 | 等多久没人接就提示打电话或申请售后 |
| ARRIVAL_MAX_FAILS | 20 | 每局 10 分钟内最多输错几次码 |

还没做：微信订阅消息通知（要小程序 AppID 和消息模板）、备用联系人。现在两边页面开着时自动刷新，不会推送。

## 4. 局的状态机

```
           报名满员                     有人超时未付/退款
  open ───────────────▶ full ───────────────────────▶ open
   │                     │
   │ 截止时间到 / 组局人确认（已付款 ≥ 最低人数）
   ▼                     ▼
 confirmed（已成局） ──开场 12 小时后──▶ finished（营销收入解冻）

 open/full ──截止时已付款 < 最低人数 / 组局人取消──▶ cancelled（全员原路退款）
```

## 5. 订单状态

```
pending（占座，15 分钟内付款） ──付款──▶ paid ──活动结束──▶ completed
   │                                    │
   └─超时/取消─▶ cancelled               └─截止前取消/局取消/售后─▶ refunding ──渠道确认到账──▶ refunded
```

关键实现：
- **防超卖**：`UPDATE parties SET joinedCount = joinedCount + 1 WHERE id=? AND status='open' AND joinedCount < maxPeople`，一条 SQL 原子占座。
- **支付回调幂等**：只有 `pending → paid` 成功的那一次才入账。
- **已关闭订单又收到付款**：自动原路退款，不吞钱；重复的支付通知直接忽略。
- **退款**：先置为 `refunding`（释放座位、冲回营销账本），再调支付渠道；渠道确认到账才变成 `refunded`。失败或处理中由定时任务按 2、4、8… 分钟（最长 6 小时）继续处理，错误原因在后台订单页可见，也可手动「重试」。渠道返回 CLOSED / ABNORMAL 时需要到微信商户平台人工处理。
- **加锁顺序**：事务里固定为 局 → 用户 → 订单（`OrdersService.lockParty`）。新写涉及订单状态的事务要遵守，否则多人同时付款会在 MySQL 上死锁。
- **时区**：每条 MySQL 连接固定为 `+08:00`（`database/data-source.ts`），不受数据库服务器时区影响。
- **C 端接口不返回** 卡座成本和结算分账（报价和服务费是公开的）：由 `common/public-view.ts` 统一过滤，新增 C 端接口也要用它。

## 6. 数据表

users、organizers、bars、parties、orders、payments、ledger_entries、after_sales、game_scores。字段注释见 `server/src/entities/*.ts`。

开发期 `DB_SYNC=true` 自动建表；上线前改为 `false`，用 TypeORM migration 管理表结构。

## 7. 前端（app/）

| 路径 | 页面 |
|---|---|
| pages/index | 首页：局列表、按区筛选 |
| pages/settings | 设置：语言、昵称、游戏震动、退出登录 |
| pages/map | 上海酒鬼地图（按真实路网生成的 SVG，可拖可捏；店铺列表在 utils/drunk-map.ts，路网数据在 scripts/map-data/） |
| pages/games | 游戏厅首页（色块墙），目录在 `src/utils/minigame-catalog.js` |
| minigames/*（分包） | 17 个小游戏，分动手、开口、抢答、帮手四组，其中手速干杯带排行榜、听我的是成人向（可用 `VITE_ADULT_GAMES=off` 关掉）。详见 [MINIGAMES.md](MINIGAMES.md) |
| pages/mine | 我的：订单、进入组局人端、客服 |
| pages/party/detail | 局详情 + 报名支付 |
| pages/order/* | 订单列表 / 详情（支付、取消、售后） |
| pages/bar/detail | 酒吧详情 + 导航 |
| organizer/*（分包） | 组局人：申请、工作台（收益）、发局、改局、局管理（名单/回本/成局/取消/线下占座/分享）、每桌收入 |

- 接口全部集中在 `src/api/index.ts`，页面不直接写 URL。
- 支付统一走 `src/utils/pay.ts`，自动区分 mock / 小程序 / APP。
- 设计语言、组件和插画用法见 [DESIGN.md](DESIGN.md)。
- 主题色在 `src/uni.scss`，UI 精修从这里和各页面 `<style>` 开始。
- 用户端和组局人端在同一个应用里，组局人页面放在分包里，不影响小程序主包体积。以后要拆成两个小程序，把 `organizer/` 拿出去即可。

## 8. 交给国内 AI 工具继续开发的建议

1. 先让工具读本文件和 `server/src/entities`，再改代码。
2. 新增接口：在对应 `modules/xxx` 加 controller 方法 → 在 `app/src/api/index.ts` 加函数 → 页面调用。
3. 改完后跑 `cd server && npm run test:e2e`，保证主流程不被改坏；改到订单、支付、统计时再跑 `npm run test:e2e:mysql`。
4. 小程序不支持 PATCH 请求，接口只用 GET / POST / PUT / DELETE。

## 9. 管理后台

### 9.1 产品使用数据（埋点）

前端 `app/src/utils/track.ts` 自动上报，攒批发送（5 秒或 20 条一批，切后台立即发）：

| 事件 | 含义 | 触发 |
|---|---|---|
| app_launch | 启动应用 | 自动 |
| page_view | 进入页面（page 字段为页面路径） | 自动（全局 mixin） |
| game_play | 玩一局小游戏（props.score） | 游戏结束 |
| lang_change | 设置里换语言，带 lang | 手动 |
| map_marker_tap | 地图上点酒吧 | 手动 |
| join_click | 点「立即报名」 | 手动 |

加新事件：在页面里 `track('事件名', { 任意属性 })`，后台「功能使用次数」表会自动出现。
未登录用户靠本地随机 deviceId 统计，登录后同时记录 userId。

### 9.2 统计指标（`GET /admin/stats/*`，参数 from / to）

| 接口 | 内容 |
|---|---|
| overview | 活跃设备、登录用户、启动次数、页面访问、新增/累计用户、付款订单、GMV、平台收入、营销分成、退款、发局数、成局率、待审核/待处理售后 |
| daily | 按天：日活、启动、访问、新增、付款订单、GMV、平台收入 |
| funnel | 访问 → 查看局详情 → 报名下单 → 完成支付 |
| pages | 页面访问排行（PV / UV） |
| events | 各功能使用次数 |
| platforms | 小程序 / APP / H5 设备分布 |

### 9.3 管理员权限（RBAC）

定义在 `server/src/common/permissions.ts`，改角色只改这一个文件。

| 权限 | 超级管理员 | 运营 | 财务 | 客服 |
|---|:-:|:-:|:-:|:-:|
| 数据看板 | ✓ | ✓ | ✓ | |
| 查看用户 / 使用记录 | ✓ | ✓ | | ✓ |
| 封禁用户 | ✓ | ✓ | | |
| 管理酒吧 / 地图点位 | ✓ | ✓ | | |
| 审核组局人 | ✓ | ✓ | | |
| 管理局 | ✓ | ✓ | | |
| 查看订单 | ✓ | ✓ | ✓ | ✓ |
| 退款 | ✓ | | ✓ | |
| 处理售后 | ✓ | | | ✓ |
| 任免管理员 | ✓ | | | |
| 查看操作日志 | ✓ | | | |

- 接口用 `@RequirePerm(Perm.XXX)` 标注；每次请求实时查库，**撤销权限立即生效**，不用等 token 过期。
- 所有后台写操作自动写入 `admin_audit_logs`（谁、何时、哪个接口、参数、IP），失败的操作不记录。
- 管理员不能修改自己的角色，防止误把自己降级。
- 第一个超级管理员由 `npm run seed` 创建（手机号 13800000000），上线前改成你们自己的手机号。

### 9.4 后台视觉

与小程序共用一套视觉语言（色板、标题字体、酒搭子角色），规则见 `docs/DESIGN.md`。
刻意避开夜店风，走年轻、运动赛事感的方向。所有颜色和字体变量在 `admin/src/styles/theme.css`，图表配色在 `admin/src/charts.ts`。
字体和插画直接引用 `app/src/static`，全部随项目打包，不依赖境外 CDN。
