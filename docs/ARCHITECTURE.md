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
| admin | 运营：录入酒吧、审核组局人、处理售后（可退款） |
| tasks | 每分钟定时任务：超时订单、截止结算、活动结束解冻（Redis 锁防多实例重复） |

统一返回格式：`{ code: 0, data, message: 'ok' }`，失败时 `code` 非 0。所有金额单位为**分**。

## 3. 定价

在 `.env` 配置，平台统一定价，营销不能自己改价（价格透明是核心卖点）：

| 变量 | 默认 | 含义 |
|---|---|---|
| PRICE_USER_DEFAULT | 13800 | 用户每人支付 |
| PRICE_ORGANIZER_DEFAULT | 10000 | 营销每人到手 |
| ORGANIZER_FEE_PER_HEAD | 0 | B 端每人服务费（会议中的「10 元」方案，待定，改这里即可） |

每笔订单落库时把 `amount / organizerAmount / platformAmount` 固化下来，以后调价不影响历史账。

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
   └─超时/取消─▶ cancelled               └─截止前取消/局取消/售后─▶ refunded
```

关键实现：
- **防超卖**：`UPDATE parties SET joinedCount = joinedCount + 1 WHERE id=? AND status='open' AND joinedCount < maxPeople`，一条 SQL 原子占座。
- **支付回调幂等**：只有 `pending → paid` 成功的那一次才入账。
- **已关闭订单又收到付款**：自动原路退款，不吞钱。
- **C 端接口不返回** 卡座成本、营销到手价。

## 6. 数据表

users、organizers、bars、parties、orders、payments、ledger_entries、after_sales、game_scores。字段注释见 `server/src/entities/*.ts`。

开发期 `DB_SYNC=true` 自动建表；上线前改为 `false`，用 TypeORM migration 管理表结构。

## 7. 前端（app/）

| 路径 | 页面 |
|---|---|
| pages/index | 首页：局列表、按区筛选 |
| pages/map | 上海酒鬼地图（原生 map 组件，坐标 GCJ-02） |
| pages/games | 游戏厅首页（霓虹灯牌墙），目录在 `src/utils/minigame-catalog.js` |
| minigames/*（分包） | 七个小游戏：抓手指、骰盅、数字炸弹、定时炸弹、真心话大冒险、谁是卧底、手速干杯（带排行榜）。详见 [MINIGAMES.md](MINIGAMES.md) |
| pages/mine | 我的：订单、进入组局人端、客服 |
| pages/party/detail | 局详情 + 报名支付 |
| pages/order/* | 订单列表 / 详情（支付、取消、售后） |
| pages/bar/detail | 酒吧详情 + 导航 |
| organizer/*（分包） | 组局人：申请、工作台（收益）、发局、局管理（名单/回本/成局/取消） |

- 接口全部集中在 `src/api/index.ts`，页面不直接写 URL。
- 支付统一走 `src/utils/pay.ts`，自动区分 mock / 小程序 / APP。
- 主题色在 `src/uni.scss`，UI 精修从这里和各页面 `<style>` 开始。
- 用户端和组局人端在同一个应用里，组局人页面放在分包里，不影响小程序主包体积。以后要拆成两个小程序，把 `organizer/` 拿出去即可。

## 8. 交给国内 AI 工具继续开发的建议

1. 先让工具读本文件和 `server/src/entities`，再改代码。
2. 新增接口：在对应 `modules/xxx` 加 controller 方法 → 在 `app/src/api/index.ts` 加函数 → 页面调用。
3. 改完后跑 `cd server && npm run test:e2e`，保证主流程不被改坏。
4. 小程序不支持 PATCH 请求，接口只用 GET / POST / PUT / DELETE。
