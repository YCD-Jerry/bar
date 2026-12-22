# 设计说明

主站、小游戏、后台共用这一套。目标：年轻、明亮、完成度高，不要一眼看出是夜店。

## 核心想法：每个人都是桌上的一味

组局就是凑一桌人。所以界面的主角是**一张桌子**和**围着它坐的酒搭子**：

- **酒搭子**：柠檬、樱桃、扎啤、气泡、橙子、冰块、草莓、橄榄、瓶盖、花生、薄荷、雪克壶，共 12 个原创角色。没有头像的用户按 id 固定分到一个。谁是卧底里也用角色代替号码。
- **桌子**（`PartyTable`）：俯视的卡座。坐了人的位子是酒搭子，空位是圆坑，下一个空位写着「你」。差几个人成局，看一眼就知道。

## 用法

| 要什么 | 用什么 |
|---|---|
| 用户头像 | `<Mate :index="user.id" :size="88" ring />` |
| 局的上座情况 | `<PartyTable :joined :max :min :seed="party.id" large />` |
| 桌上写别的字（已成局、坐满 ¥1000） | `<PartyTable label="" />`；组局人自己看时加 `:invite="false"`，不出现「你」 |
| 局卡片 | `<PartyCard :party />`，底色由 `partyTone(id)` 定，列表和详情一致 |
| 页面顶部 | `<TopBar title="" back />`，页面要设 `navigationStyle: custom` |
| 写死的大字 | `class="disp"` |
| 局名、昵称等动态大字 | `class="disp-dyn"` |
| 主按钮 / 次按钮 | `class="btn"` / `class="btn-ghost"` |
| 表单 | 页面样式里 `@import '@/styles/form.scss'`，用 `field` / `label` / `input` / `hint` / `pair` |
| 图标 | `/static/art/i-*.svg`，不要用系统 emoji |

## 颜色

变量在 `app/src/uni.scss`。纸白 `#f4f5f7` 打底，墨黑 `#111114` 写字和做主按钮，大面积只用一种饱和色，其他颜色交给角色。
蓝 `#2f5bff`、粉 `#ff5fa2`、黄 `#ffd400`、红 `#ff4b2b`、紫 `#7a4dff`、青柠 `#c6f432`、青 `#00c2a8`。

## 插画

全部由 `app/scripts/gen-art.mjs` 画出来，是代码不是图片素材，没有版权问题。画法：纯色块面、一层暗面、一处高光，**不描边**；眼睛和嘴共用一套。改完跑 `npm run art`（底部导航图标要用到 Chrome）。

## 字体

标题用抖音美好体，SIL OFL 1.1，可商用，来源见 `app/scripts/font/README.md`。

- `src/styles/font.scss`：只含界面和题库用到的字，约 113 KB，内嵌进样式，小程序也能用。**新增界面文字后要重新跑 `npm run font`**，否则新字会掉回系统字体。
- `src/static/h5/zuju-full.woff2`：GB2312 全字库，给动态文字用。H5 直接用；小程序和 APP 需要把它传到自己的 CDN，再配 `VITE_FONT_URL`。没配时动态标题用系统粗体。

## 管理后台

变量在 `admin/src/styles/theme.css`。字体、插画、角色顺序直接引用 `app/`，不另存一份，所以构建后台时要有完整仓库。彩色徽章只给需要注意的状态，正常状态一律用灰色（`data-hue="gray"`）。图表颜色用蓝、红、`--chart-teal`，已检查过色觉障碍下能分清。

## 动效

一屏只有一个主要动作：首页是酒搭子从桌沿后面探头，局详情是依次入座，游戏是摇盅、掀盅、炸弹变慌、翻牌、全屏结果。系统开了"减弱动态效果"时在 H5 上自动关闭。

## 不要做

- 深色霓虹、夜店风（2026-12-21 已否决）。
- 奶油底、粗黑描边、硬投影。那是参考作品的长相，像了就是抄袭。
- 白卡片堆满屏、系统 emoji、英文小标签、01/02/03 编号。

## 演示版

`cd app && npm run build:demo` 出一个不连后端、可以点完整流程的 H5，数据在 `src/api/demo.ts`。

## 待落地

酒鬼地图的手绘底图。目前地图页用腾讯原生地图，点位图标由 `gen-art.mjs` 画、`gen-tabs.sh` 转成 `static/map/*.png`。
