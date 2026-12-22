# 用户端组件和页面写法

`app/` 是 uni-app（Vue 3 + TS），一套代码出微信小程序、APP 和网页。组件在 `app/src/components/`。

## 组件

| 要什么 | 用什么 |
|---|---|
| 用户头像 | `<Mate :index="user.id" :size="88" ring />`，`ring` 带圆形底色 |
| 局的上座情况 | `<PartyTable :joined="p.joinedCount" :max="p.maxPeople" :min="p.minPeople" :seed="p.id" large />` |
| 桌上写别的字 | `<PartyTable label="已成局" />` |
| 组局人看自己的局 | 加 `:invite="false"`，不出现“你” |
| 局卡片 | `<PartyCard :party="p" />`，组局人端加 `organizer` |
| 页面顶部 | `<TopBar title="我的订单" back />`，右侧内容放默认插槽 |
| 刘海或灵动岛下吊一只酒搭子 | `<TopBar peek="olive" />` |
| 轻提示 | `say('已复制')`，来自 `@/utils/screen`，从灵动岛或刘海里长出来，不用 `uni.showToast` |
| 界面文字 | `t('还剩 {n} 座', { n })`，来自 `@/utils/i18n`；后端返回的中文提示用 `tServer()` |
| 二次确认 | `await ask(标题, 说明)`，标题写成能用“确定 / Yes”回答的问句 |
| 时间、营业时间、地址 | `when()` `hours()` `where()`，来自 `@/utils/format`，两种语言写法不同 |
| 屏幕尺寸、状态栏、安全区 | `screen`，来自 `@/utils/screen` |
| 可拖可捏的大图 | `<PanZoom>`，用法看 `pages/map/map.vue` |
| 写死的大字 | `class="disp"` |
| 局名、昵称等动态大字 | `class="disp-dyn"` |
| 主按钮 / 次按钮 | `class="btn"` / `class="btn-ghost"` |
| 表单 | `@import '@/styles/form.scss'`，用 `field` `label` `input` `hint` `pair` |
| 图标 | `/static/art/i-*.svg` |

`PartyTable` 不传 `label` 时自己算文案：人不够写“差 N 人成局”，够了写“还剩 N 座”，坐满写“满座”。人多时座位会自动缩小。

`seed` 决定坐的是哪几个酒搭子。同一个局在列表和详情里都传局的 id，角色才不会变。

**`disp` 和 `disp-dyn` 不能混用。** `disp` 的字库只含代码里出现过的字，所以只能给写死的文字；用户输入的内容用 `disp-dyn`。

## 新页面骨架

页面要在 `app/src/pages.json` 里登记，并设 `"navigationStyle": "custom"`，否则会多出一条系统导航栏。

```vue
<template>
  <view class="page">
    <TopBar back />
    <view class="head"><text class="disp title">{{ t('你坐上这桌了') }}</text></view>
    <view class="sheet"><!-- 内容 --></view>
  </view>
</template>

<script setup lang="ts">
import TopBar from '@/components/TopBar.vue';
import { t } from '@/utils/i18n';
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $yellow; color: $ink; display: flex; flex-direction: column; }
.head { padding: 12rpx 40rpx 40rpx; }
.title { font-size: 92rpx; line-height: 1.08; letter-spacing: -2rpx; }
.sheet { flex: 1; margin-top: 48rpx; padding: 34rpx 24rpx calc(60rpx + env(safe-area-inset-bottom)); border-radius: 52rpx 52rpx 0 0; background: $paper; }
</style>
```

## 照着哪个页面写

| 要做的 | 参考 |
|---|---|
| 大标题加角色的首屏、空列表 | `pages/index/index.vue` |
| 详情加底部操作栏 | `pages/party/detail.vue` |
| 色块入口 | `pages/mine/mine.vue` |
| 色块墙 | `pages/games/games.vue` |
| 表单 | `organizer/create.vue`、`pages/login/login.vue` |

## 容易踩的坑

- 小程序主包不能引用分包里的文件。首页和游戏都要用的东西放 `utils/` 或 `components/`。
- 小程序不支持 PATCH，接口只用 GET / POST / PUT / DELETE。
- 金额单位是分，显示时用 `yuan()`；时间用 `when()`，会写成“今晚 22:00”。
- 接口写在 `src/api/index.ts`，页面里不写网址。新页面要能在演示版里走通，就在 `src/api/demo.ts` 补假数据；酒吧只写“示例酒吧”，不放真实店名。
- 首屏不写固定高度。灵动岛手机的状态栏有 59px，SE 只有 20px，写死会压字。矮屏的游戏页用 `.short`。
- 贴底的元素要加 `env(safe-area-inset-bottom)`。
- 微信右上角有胶囊按钮，`TopBar` 已经让开了，不要自己另写导航栏。
