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
| 谁最有可能 | minigames/likely | 念题，倒数三二一，全场一起指，被指最多的喝 |
| 敢不敢 | minigames/dare | 做到了给下一位加注，最多三口；认罚的喝掉赌注 |
| 逛三园 | minigames/garden | 跟着节拍接龙，四拍一个人，越来越快 |
| 听我的 | minigames/boss | 成人向双人卡，猜拳赢的人说了算 |
| 表情猜词 | minigames/emoji | 几个表情拼一个词，十秒四选一，答对传手机 |
| 猜国旗 | minigames/flag | 同一套四选一，干扰项优先挑同一个大洲 |
| 脑筋急转弯 | minigames/riddle | 念题抢答，答案在卡上翻出来 |
| 大转盘 | minigames/wheel | 转盘决定罚什么，瓶子决定罚谁 |
| 举牌 | minigames/sign | 写一句话，横过来铺满屏幕 |

游戏厅按动手、开口、抢答、帮手分四组（`minigame-catalog.js` 的 `group` 和 `HALL`）。

## 成人向游戏

“听我的”在目录里标了 `adult: true`：

- 每次进去都要重新确认两个人都满 18 岁、都愿意，不记住选择。
- 每张都能跳过，跳过没有惩罚。“停”按钮一直在，按了就结束。
- 题目只写到牵手、对视、耳语这个程度，不写裸露、疼痛、束缚和逼酒。
- 打包时设 `VITE_ADULT_GAMES=off`，游戏厅不显示，直接打开链接也会退回游戏厅。审核不过就用这个开关出一版，其他游戏不受影响。

## 分层

```
app/src/utils/minigame-catalog.js   游戏目录 + 游戏色（主包。小程序主包不能引用分包文件，所以放这里）
app/src/minigames/
  core/        规则层：纯 JS、不碰界面、随机数可注入。三端共用，后端也能直接用
  party.js / quiz-bank.js   第二批游戏的题库，由 content.js 统一导出；英文在 party.en.js
  static/flags/ 国旗，来自 flag-icons（MIT，见目录里的 LICENSE.txt）
  content.js   题库和玩法说明（纯数据，后续可改成接口下发，方便运营换题和内容审核）
  poster.scss  小游戏样式（撞色色块 + 特粗字体），只在小游戏页面里引入
  components/GameShell.vue   通用外壳：导航栏、玩法弹层、全屏结果、舞台和底部按钮插槽
  components/Card.vue        白色题卡
  components/Quiz.vue        四选一抢答：十秒倒计时、连对、传手机
  fx.ts        震动反馈
  *.vue        每个游戏一个页面，只管状态和界面
app/tests/minigames.test.js         规则层单元测试（cd app && npm test）
```

团队用国内 AI 工具重做 UI 时，改 `poster.scss` 和各页面的 `<template>` / `<style>` 即可，`core/` 不用动。

## 新增一个游戏

1. 规则写成纯函数放进 `core/`，在 `core/index.js` 导出，并在 `app/tests/` 补测试。
2. 在 `utils/minigame-catalog.js` 的 `GAMES` 里加一条（id、名字、颜色）。
3. 在 `content.js` 的 `RULES` 里加玩法说明。
4. 在 `scripts/gen-art.mjs` 里画一张 `game-<id>`，跑 `npm run art`。
5. 新建 `minigames/<id>.vue`，用 `<GameShell id="<id>">` 包起来，照着现有页面写。
6. 在 `pages.json` 的 `minigames` 分包里登记页面。

## 设计说明

见 [DESIGN.md](DESIGN.md)，小游戏和主站是同一套设计语言。

## 还没做的

- 提示音：需要放本地短音频后用 `uni.createInnerAudioContext` 播放，现在只有震动。
- 真·摇一摇：骰盅可以接 `uni.onAccelerometerChange`。
- 真机测试：目前只验证了类型检查、小程序和 H5 构建，以及 H5 的页面截图，没有在微信开发者工具和真机上跑过。

## 合规提醒

- 首页底部的"理性饮酒 · 未成年人请勿饮酒 · 喝酒不开车"上线时请保留。
- 真心话大冒险的题目都可以"喝一口跳过"。新增题目请保持这个原则，不要加入强迫、涉黄或涉及人身安全的内容，小程序审核对此很严。成人向的题只放在“听我的”里。
