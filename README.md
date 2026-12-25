# 局序 · 酒吧拼座平台（底层架构）

透明价、有售后的酒吧卡座拼局平台，取代传统「局头 / 枪手」。首发城市：**上海**。

- **用户端（TOC）**：浏览局 → 报名 → 支付（组局人报价 + 平台服务费，明细可见） → 到场；未成局自动退款，有售后。
- **组局人端（TOB）**：酒吧营销发布卡座拼局，平台帮招人，自己定每人报价，实时看回本进度。
- **引流**：上海酒鬼地图 + 免费小游戏（排行榜）。
- **管理后台**：产品使用数据（启动次数、日活、页面访问、功能使用、报名转化）、交易数据、管理员分级权限与操作日志。

> 本仓库只负责「底层架构」：数据模型、业务流程、接口、跨端框架、部署方案都已打通。
> 视觉设计已定稿，规则见 [docs/DESIGN.md](docs/DESIGN.md)。继续做界面时，让 AI 工具先读 [zuju-design skill](.claude/skills/zuju-design/SKILL.md)：Claude Code 打开本仓库会自动加载，其他工具（通义灵码 / Trae 等）把这个文件发给它即可。

## 目录

```
bar-zuju/
├── server/          后端：NestJS + TypeORM + MySQL 8 + Redis（Node 22）
├── app/             前端：uni-app (Vue3 + TS)，一套代码 → 微信小程序 / iOS & Android APP / H5
├── admin/           Web 管理后台：Vue3 + Element Plus + ECharts（数据看板、用户、审核、售后、权限）
├── docs/
│   ├── ARCHITECTURE.md   架构说明、数据模型、状态机、接口清单
│   └── DEPLOY_CN.md      中国大陆网络 / 备案 / 腾讯云部署方案
└── docker-compose.yml    本地或单机一键起 MySQL + Redis + 后端
```

## 为什么这样选（小程序还是 APP 不用现在定）

前端用 **uni-app**：同一份代码 `npm run build:mp-weixin` 出微信小程序，`build:app` 出 APP，`build:h5` 出网页。
建议 Demo 先上**微信小程序**（审核快、用户不用下载、能直接分享到微信群，最贴合营销现有的私域推广），APP 以后再打包，不用重写。

## 本地跑起来

需要 Node 22。国内网络先切镜像源：`npm config set registry https://registry.npmmirror.com`

```bash
# 1. 后端（无 MySQL 时可用 SQLite 快速体验）
cd server
cp .env.example .env
npm install
# 有 Docker：docker compose up -d mysql redis   然后 npm run start:dev
# 没 Docker：DB_TYPE=better-sqlite3 DB_NAME=dev.sqlite REDIS_URL= npm run start:dev
npm run seed          # 写入示例酒吧、管理员、组局人和两个局（另开终端，环境变量同上）
# 接口文档： http://localhost:3000/api/docs

# 2. 前端
cd ../app
npm install
npm run dev:h5          # 浏览器预览
npm run dev:mp-weixin   # 用「微信开发者工具」导入 app/dist/dev/mp-weixin

# 3. 管理后台
cd ../admin
npm install
npm run dev             # http://localhost:5174 ，用管理员手机号 13800000000 登录
npm run build:demo      # 不用后端的后台试用版，输出在 admin/dist-demo，数据是编的
```

开发环境短信验证码会直接在接口返回（`devCode`），登录页会自动填上；支付走模拟支付（`PAY_PROVIDER=mock`）。
示例账号：管理员 `13800000000`，组局人 `13900000000`。

固定验证码的测试管理员：在 `server/.env` 里填 `TEST_LOGIN_PHONE`（11 个 1）和 `TEST_LOGIN_CODE`（6 个 1），不用收短信。默认关着，正式环境填了会拒绝启动。网页试玩版不连后端，直接就能用这个账号登录。

## 测试

```bash
cd server && npm run test:e2e        # 内存 SQLite，不需要任何依赖
# 真实 MySQL 8 + Redis（会清空数据库，库名必须以 _test 结尾，先建好 zuju_test 并授权）
E2E_REDIS_URL=redis://127.0.0.1:6379/15 npm run test:e2e:mysql
```
覆盖：组局人申请 → 发局 → 多人报名支付 → 满员拦截 → 截止前退款释放座位 → 截止自动成局 / 人数不足自动退款 → 活动结束营销收入解冻；退款失败重试、重复支付通知、关单后到账；MySQL 下的并发抢座、同时付款、时区。

## 已做 / 待做

需要准备哪些账号和材料，见 [docs/ACCOUNTS.md](docs/ACCOUNTS.md)。

| 已完成 | 待接入（需营业执照或账号） |
|---|---|
| 小程序登录、手机号登录、JWT、角色权限 | 小程序 AppID、微信支付商户号（需营业执照） |
| 局的完整状态机、防超卖、超时释放座位 | 腾讯云短信签名与模板（需备案主体） |
| 模拟支付 + 微信支付 APIv3 代码（JSAPI/APP/退款/回调验签解密） | 营销提现（商家转账 / 分账） |
| 营销收入账本（冻结 → 可提现） | 实名认证 / 年满 18 岁核验 |
| 售后工单、Web 管理后台（看板/用户/审核/订单/售后/权限/日志） | 数据量大后把埋点迁到腾讯云 CLS 或 ClickHouse |
| 酒鬼地图接口与页面、小游戏 + 排行榜 | 地图点位数据、图片素材、UI 精修 |
