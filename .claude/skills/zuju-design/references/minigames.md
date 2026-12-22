# 小游戏

免费引流用的酒桌游戏，一台手机放桌上大家玩。完整说明见 `docs/MINIGAMES.md`。

## 画面

- 每个游戏整屏铺自己的颜色，不用纸白底。颜色在 `app/src/utils/minigame-catalog.js` 的 `HUES`，通过 `--hue`（底色）和 `--on`（字色）传下去。`HUES` 的键名是历史遗留，例如 `cyan` 实际是蓝色，以色值为准。
- 屏幕中间只有一个主角，会随局势变表情。例如数字炸弹的范围越小，炸弹越慌。
- 操作按钮放底部，高 124rpx，酒桌上单手、光线暗也按得准。
- 结果全屏展示：光芒、彩纸、角色、超大的字。用 `shell.value?.flash({ title, lines, art, hue, onClose })`。标题一般不超过 3 个字。
- 关键时刻震动：`tap()` 轻，`thud()` 重。

## 现成的零件

- 念一段字的卡片用 `components/Card.vue`，四选一用 `components/Quiz.vue`，只要给题库。
- 分包里的组件要自己引一次 `poster.scss`，页面引了管不到组件里面。页面里想盖过 `.mg-btn` 这类公共样式，要多写一层类名，例如 `.mg-btn.stop`。
- 表情符号只能当题目出现，而且只写在 `quiz-bank.js` 里，界面上照旧不用。

## 玩法

- 参考别家时只借玩法，不借界面和题目，还要加一点自己的东西。例如“敢不敢”加了赌注，“逛三园”加了越来越快的节拍。

- 原创，或者用骰子、抓手指这类公共玩法。不抄别家的具体规则、题目和关卡。
- 不用注册，不用每人一台手机，10 秒能讲明白。
- 任何惩罚都可以“喝一口跳过”。不强迫、不涉黄、不涉及人身安全，小程序审核很严。

## 加一个游戏

1. 规则写成纯函数，放进 `app/src/minigames/core/`，随机数可注入，在 `core/index.js` 导出，在 `app/tests/` 补测试。规则层不碰界面。
2. `utils/minigame-catalog.js` 的 `GAMES` 加一条。`group` 决定放进游戏厅哪一组，`hue` 选一个和相邻卡片不同的。成人向的标 `adult: true`。
3. `minigames/content.js` 的 `RULES` 加玩法说明，`content.en.js` 写英文版；题库用 `content()`（来自 `content-pick.js`）取，页面上的字用 `t()`，英文加到 `content.en.js` 的 `EN_UI`。
4. `gen-art.mjs` 画 `game-<id>`，跑 `npm run art`。
5. 新建 `minigames/<id>.vue`：

   ```vue
   <template>
     <GameShell id="<id>" ref="shell">
       <!-- 舞台 -->
       <template #dock>
         <view class="mg-btn main" hover-class="mg-btn-hover" @click="start">开始</view>
       </template>
     </GameShell>
   </template>
   <style lang="scss">
   @import './poster.scss';
   </style>
   ```

6. `pages.json` 的 `minigames` 分包里登记，`navigationStyle` 设为 `custom`。
7. 蓝、红、紫、酒红这类深色游戏，`pages.json` 里加 `navigationBarTextStyle: white`，`scripts/demo-shell.mjs` 的深色页名单也要加。页面标题加到 `utils/i18n.ts` 的 `TITLES`。游戏数量是自动数的。
8. 重新生成字体，见 `art.md`。
