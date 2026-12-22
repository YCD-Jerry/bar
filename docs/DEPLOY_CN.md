# 中国大陆网络与上线方案（上海）

## 1. 原则

- 服务器、数据库、存储全部放**国内云的上海地域**（推荐腾讯云，和微信生态最近；阿里云也可以）。
- 不用任何境外服务：不用 Google Fonts / Google Maps / Firebase / Vercel / Cloudflare / 境外 npm CDN。
- 地图用**腾讯位置服务**或高德，坐标统一 **GCJ-02**（`uni.getLocation({ type: 'gcj02' })`）。
- 依赖安装用镜像：npm → `registry.npmmirror.com`；Docker → 腾讯云镜像加速 / TCR。

## 2. 资质时间线（必须先于上线）

| 事项 | 依赖 | 说明 |
|---|---|---|
| 营业执照 | — | 计划 2027 年前办好。经营范围建议含「信息技术服务、互联网信息服务、票务代理/活动策划」 |
| 域名 + ICP 备案 | 营业执照、国内服务器 | 腾讯云控制台提交，一般 1–3 周。**没有备案的域名，小程序无法请求，APP 也无法正常上架** |
| 小程序注册（企业主体）+ 小程序备案 | 营业执照 | 个人主体的小程序**不能**开通微信支付 |
| 微信支付商户号 | 营业执照、对公账户 | 开通后与小程序 AppID 绑定 |
| APP 备案 + 软件著作权 | 营业执照 | 只有做 APP 时才需要；各大安卓应用商店要求软著 |
| 腾讯云短信签名/模板 | 已备案主体 | 手机号登录用 |

> Demo 阶段（1 月 11 日前）不需要等这些：用 H5 或小程序开发者工具 + 模拟支付即可完整演示。

## 3. 推荐部署（起步规模）

| 资源 | 腾讯云产品 | 起步规格 |
|---|---|---|
| 应用服务器 | 轻量应用服务器 / CVM（上海） | 2 核 4G |
| 数据库 | TencentDB for MySQL 8.0 | 1 核 1G 起，可先和应用同机用 docker 跑 |
| 缓存 | 云数据库 Redis | 可先同机 docker |
| 图片 | COS + CDN | 酒吧封面、地图素材、售后凭证 |
| HTTPS | 免费 SSL 证书 + Nginx | 小程序要求 HTTPS + 已备案域名 |

最省事的上线方式：一台上海的服务器装 Docker → 配置镜像加速 → `docker compose up -d`。
也可以用**微信云托管**直接部署 `server/Dockerfile`，免运维，且调用微信接口可免鉴权。

## 4. 上线检查清单

- [ ] `server/.env`：`NODE_ENV=production`、随机 `JWT_SECRET`、`DB_SYNC=false`、`PAY_PROVIDER=wechat`
- [ ] 数据库连接：`DB_ALLOW_PUBLIC_KEY_RETRIEVAL=false`，数据库开启 SSL 后设 `DB_SSL=true`
- [ ] 微信支付证书放到 `server/certs/`（不要提交到 Git）
- [ ] 小程序后台配置 request 合法域名、地图隐私接口（getLocation）
- [ ] `app/.env.production` 的 `VITE_API_BASE` 改成备案域名
- [ ] 隐私政策、用户协议、未成年人禁止饮酒提示
- [ ] 数据库每日自动备份（TencentDB 自带）
- [ ] 管理后台：`cd admin && npm run build`，把 `admin/dist` 放到 Nginx，例如 `https://admin.你的域名`，`/api` 反向代理到后端
- [ ] 管理后台建议只对公司 IP 开放，或在 Nginx 加一层访问限制
- [ ] seed 的管理员手机号换成你们自己的
