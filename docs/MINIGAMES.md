# 小游戏模块

免费引流用的酒桌小游戏。入口是底部「游戏」tab（`app/src/pages/games/games.vue`），游戏本身在 `minigames` 分包里，不占小程序主包体积。

| 游戏 | 页面 | 玩法一句话 |
|---|---|---|
| 抓手指 | minigames/grab | 手机当庄家蹦词，口令词一出，掌心抓、手指逃 |
| 骰盅 | minigames/dice | 1–6 颗骰子，盖盅、偷看、开盅，吹牛和比大小都能玩 |
| 数字炸弹 | minigames/number | 轮流猜数，范围越缩越小，踩中的喝 |
| 定时炸弹 | minigames/fuse | 看题接龙传手机，引线长度随机 |
| 真心话大冒险 | minigames/truth | 破冰 / 微醺 / 上头三档题库 |
| 谁是卧底 | minigames/spy | 传手机看词，投票出局，自动判胜负 |
| 手速干杯 | minigames/cheers | 20 秒点酒杯，成绩进全服排行榜 |

## 分层

```
app/src/utils/minigame-catalog.js   游戏目录 + 游戏色（主包。小程序主包不能引用分包文件，所以放这里）
app/src/minigames/
  core/        规则层：纯 JS、不碰界面、随机数可注入。三端共用，后端也能直接用
  content.js   题库和玩法说明（纯数据，后续可改成接口下发，方便运营换题和内容审核）
  poster.scss  小游戏样式（撞色色块 + 特粗字体），只在小游戏页面里引入
  components/GameShell.vue   通用外壳：玩法弹层、全屏闪爆、舞台和底部按钮插槽
  fx.ts        震动反馈
  *.vue        每个游戏一个页面，只管状态和界面
app/tests/minigames.test.js         规则层单元测试（cd app && npm test）
prototypes/minigames-h5/            零依赖的纯 H5 原型，设计参考用，可直接用静态服务器打开
```

团队用国内 AI 工具重做 UI 时，改 `poster.scss` 和各页面的 `<template>` / `<style>` 即可，`core/` 不用动。

## 新增一个游戏

1. 规则写成纯函数放进 `core/`，在 `core/index.js` 导出，并在 `app/tests/` 补测试。
2. 在 `utils/minigame-catalog.js` 的 `GAMES` 里加一条（id、名字、颜色）。
3. 在 `content.js` 的 `RULES` 里加玩法说明。
4. 新建 `minigames/<id>.vue`，用 `<GameShell id="<id>">` 包起来，照着现有页面写。
5. 在 `pages.json` 的 `minigames` 分包里登记页面。

## 设计说明

- 方向是撞色色块加特粗字体的海报风格，年轻、明亮，不做成一看就是夜店的深色调。首页是一面色块墙，进游戏后整屏铺这个游戏的颜色。
- 和参考作品的区别：不用奶油底、粗黑描边和硬投影，靠大面积纯色、超大字号和角落里的大序号做识别。题库是原创的。
- 颜色通过 `--hue`（底色）和 `--on`（底色上的文字色）两个 CSS 变量注入，定义在 `utils/minigame-catalog.js` 的 `HUES`。换品牌色只改这一处和 `pages.json` 里各游戏页的导航栏颜色。
- 每屏只做一件事，主按钮是黑色胶囊，固定在底部拇指区。
- 第一版做过深色霓虹风，已被否决（2026-12-21），不要再往那个方向改。

## 还没做的

- 提示音：需要放本地短音频后用 `uni.createInnerAudioContext` 播放，现在只有震动。
- 真·摇一摇：骰盅可以接 `uni.onAccelerometerChange`。
- 真机测试：目前只验证了类型检查、小程序和 H5 构建，以及 H5 的页面截图，没有在微信开发者工具和真机上跑过。
- `prototypes/minigames-h5` 里的 `core/` 是规则层的一份拷贝，以 `app/src/minigames/core` 为准。

## 合规提醒

- 首页底部的"理性饮酒 · 未成年人请勿饮酒 · 喝酒不开车"上线时请保留。
- 真心话大冒险的题目都可以"喝一口跳过"。新增题目请保持这个原则，不要加入强迫、涉黄或涉及人身安全的内容，小程序审核对此很严。
