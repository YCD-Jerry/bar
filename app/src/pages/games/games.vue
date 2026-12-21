<template>
  <view class="hall">
    <view class="head">
      <text class="kicker">FREE · 免费玩</text>
      <text class="title">今晚<text class="title-alt">玩什么</text></text>
      <view class="dots"><view v-for="g in games" :key="g.id" class="dot" :style="hueStyle(g.hue)" /></view>
      <text class="sub">一台手机就能开局的酒桌游戏。</text>
    </view>

    <view class="wall">
      <view v-for="(g, i) in games" :key="g.id" class="tile" :class="{ wide: i === 0 }" :style="hueStyle(g.hue)" hover-class="mg-btn-hover" @click="open(g.id)">
        <text class="tile-no">{{ String(i + 1).padStart(2, '0') }}</text>
        <text class="tile-en">{{ g.en }}</text>
        <text class="tile-name" :class="{ long: g.name.length > 4 }">{{ g.name }}</text>
        <text class="tile-blurb">{{ g.blurb }}</text>
        <view class="chips"><text class="chip">{{ g.tag }}</text><text class="chip">{{ g.players }}</text></view>
      </view>
    </view>

    <text class="foot">理性饮酒 · 未成年人请勿饮酒 · 喝酒不开车</text>
  </view>
</template>

<script setup lang="ts">
// 游戏厅首页：一面撞色色块墙。具体游戏在 minigames 分包里，不占主包体积。
import { GAMES, RANKED_GAMES, hueStyle } from '@/utils/minigame-catalog.js';

const games = [...GAMES, ...RANKED_GAMES];
const open = (id: string) => uni.navigateTo({ url: `/minigames/${id}` });
</script>

<style lang="scss" scoped>
$ink: #111114;
.hall { min-height: calc(100vh - var(--window-top, 0px) - var(--window-bottom, 0px)); box-sizing: border-box; display: flex; flex-direction: column; padding: 40rpx 28rpx; background: #f4f5f7; color: $ink; }
.head { display: flex; flex-direction: column; padding: 0 8rpx 40rpx; }
.kicker { font-size: 24rpx; font-weight: 900; letter-spacing: 8rpx; font-style: italic; }
.title { font-size: 120rpx; font-weight: 900; line-height: 1.1; letter-spacing: -6rpx; margin-top: 8rpx; }
.title-alt { color: #ff4b2b; }
.dots { display: flex; margin: 20rpx 0 16rpx; }
.dot { width: 28rpx; height: 28rpx; border-radius: 50%; margin-right: 12rpx; background: var(--hue); }
.sub { font-size: 28rpx; font-weight: 600; opacity: .65; }
.wall { display: flex; flex-wrap: wrap; justify-content: space-between; }
.tile {
  position: relative; overflow: hidden;
  width: 336rpx; min-height: 330rpx; box-sizing: border-box; margin-bottom: 22rpx; padding: 32rpx 30rpx;
  display: flex; flex-direction: column; border-radius: 48rpx;
  background: var(--hue); color: var(--on);
  &.wide { width: 100%; min-height: 300rpx; }
}
/* 压在角落里的超大序号 */
.tile-no { position: absolute; right: -10rpx; bottom: -56rpx; font-size: 240rpx; font-weight: 900; font-style: italic; line-height: 1; letter-spacing: -12rpx; opacity: .16; }
.wide .tile-no { font-size: 340rpx; bottom: -84rpx; }
.tile-en { font-size: 24rpx; font-weight: 900; letter-spacing: 6rpx; font-style: italic; opacity: .75; }
.tile-name { font-size: 52rpx; font-weight: 900; line-height: 1.15; margin: 12rpx 0 10rpx; letter-spacing: -1rpx; }
.tile-name.long { font-size: 44rpx; }
.wide .tile-name { font-size: 96rpx; letter-spacing: -4rpx; }
.tile-blurb { font-size: 24rpx; font-weight: 600; opacity: .8; flex: 1; position: relative; }
.chips { display: flex; flex-wrap: wrap; margin-top: 18rpx; position: relative; }
.chip { font-size: 22rpx; font-weight: 800; padding: 6rpx 20rpx; margin-right: 10rpx; border-radius: 999rpx; background: $ink; color: #fff; }
.foot { margin-top: auto; padding: 24rpx 0; text-align: center; font-size: 22rpx; font-weight: 600; opacity: .5; letter-spacing: 3rpx; }
</style>
