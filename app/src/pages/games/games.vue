<template>
  <view class="mg-page hall">
    <view class="head" :style="hueStyle('pink')">
      <text class="kicker">TONIGHT · SHANGHAI</text>
      <text class="title neon">今晚玩什么</text>
      <text class="sub">酒桌游戏一台手机就能开局，全部免费。</text>
    </view>

    <view class="wall">
      <view v-for="(g, i) in games" :key="g.id" class="sign tube" :class="{ wide: i === 0 }" :style="hueStyle(g.hue)" hover-class="mg-btn-hover" @click="open(g.id)">
        <text class="sign-en">{{ g.en }}</text>
        <text class="sign-name neon">{{ g.name }}</text>
        <text class="sign-blurb">{{ g.blurb }}</text>
        <view class="chips"><text class="chip">{{ g.tag }}</text><text class="chip">{{ g.players }}</text></view>
      </view>
    </view>

    <text class="foot">理性饮酒 · 未成年人请勿饮酒 · 喝酒不开车</text>
  </view>
</template>

<script setup lang="ts">
// 游戏厅首页：一面霓虹灯牌墙。具体游戏在 minigames 分包里，不占主包体积。
import { GAMES, RANKED_GAMES, hueStyle } from '@/utils/minigame-catalog.js';

const games = [...GAMES, ...RANKED_GAMES];
const open = (id: string) => uni.navigateTo({ url: `/minigames/${id}` });
</script>

<style lang="scss">
@import '@/minigames/neon.scss';

.hall { padding: 40rpx 28rpx; }
.head { display: flex; flex-direction: column; padding: 0 8rpx 36rpx; }
.kicker { font-size: 22rpx; letter-spacing: 10rpx; color: $mg-mute; }
.title { font-size: 76rpx; font-weight: 900; letter-spacing: 4rpx; line-height: 1.25; }
.sub { font-size: 26rpx; color: $mg-mute; }
.wall { display: flex; flex-wrap: wrap; justify-content: space-between; }
.sign {
  width: 334rpx; min-height: 300rpx; box-sizing: border-box; margin-bottom: 26rpx; padding: 30rpx;
  display: flex; flex-direction: column; background: $mg-panel;
  &.wide { width: 100%; min-height: 260rpx; }
}
.sign-en { font-size: 24rpx; letter-spacing: 8rpx; color: var(--hue); }
.sign-name { font-size: 40rpx; font-weight: 900; margin: 10rpx 0 6rpx; }
.wide .sign-name { font-size: 64rpx; }
.sign-blurb { font-size: 24rpx; color: $mg-mute; flex: 1; }
.chips { display: flex; flex-wrap: wrap; margin-top: 16rpx; }
.chip { font-size: 20rpx; padding: 4rpx 18rpx; margin-right: 12rpx; border-radius: 999rpx; border: 1px solid var(--hue); color: var(--hue); }
.foot { margin-top: auto; padding: 24rpx 0; text-align: center; font-size: 22rpx; color: $mg-mute; letter-spacing: 3rpx; }
</style>
