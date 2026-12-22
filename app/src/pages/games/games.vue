<template>
  <view class="hall" :class="lang">
    <TopBar peek="cherry" />
    <view class="head">
      <text class="disp title">{{ t('玩一把') }}</text>
      <image class="d1" src="/static/art/mate-ice.svg" mode="aspectFit" />
      <image class="d2" src="/static/art/mate-olive.svg" mode="aspectFit" />
    </view>
    <text class="sub">{{ t('一台手机放桌上，七个游戏随便开。') }}</text>

    <view class="wall">
      <view v-for="(g, i) in games" :key="g.id" class="tile" :class="{ wide: i === 0 }" :style="hueStyle(g.hue) + `animation-delay:${i * 50}ms`" hover-class="pressed" @click="open(g.id)">
        <text class="disp name">{{ t(g.name) }}</text>
        <text v-if="i === 0" class="blurb">{{ t(g.blurb) }}</text>
        <text class="people">{{ t(g.players) }}</text>
        <image class="art" :src="`/static/art/game-${g.id}.svg`" mode="aspectFit" />
      </view>
    </view>

    <text class="foot">{{ t('理性饮酒，未成年人请勿饮酒，喝酒不开车。') }}</text>
  </view>
</template>

<script setup lang="ts">
// 游戏厅首页。具体游戏在 minigames 分包里，不占主包体积。
import { lang, t } from '@/utils/i18n';
import TopBar from '@/components/TopBar.vue';
import { GAMES, RANKED_GAMES, hueStyle } from '@/utils/minigame-catalog.js';

const games = [...GAMES, ...RANKED_GAMES];
const open = (id: string) => uni.navigateTo({ url: `/minigames/${id}` });
</script>

<style lang="scss" scoped>
.hall { min-height: calc(100vh - var(--window-bottom, 0px)); box-sizing: border-box; padding-bottom: 30rpx; background: $paper; color: $ink; }
.head { position: relative; padding: 0 40rpx; }
.title { font-size: 190rpx; line-height: 1; letter-spacing: -8rpx; }
.en .title { font-size: 150rpx; }
.d1, .d2 { position: absolute; width: 130rpx; height: 130rpx; animation: hop 2.400s ease-in-out infinite; }
.d1 { right: 30rpx; bottom: -56rpx; }
.d2 { right: 16rpx; bottom: 84rpx; width: 112rpx; height: 112rpx; animation-delay: -1s; }
.sub { display: block; padding: 14rpx 40rpx 34rpx; font-size: 30rpx; font-weight: 600; }
.wall { display: flex; flex-wrap: wrap; justify-content: space-between; padding: 0 24rpx; }
.tile { position: relative; overflow: hidden; box-sizing: border-box; width: calc(50% - 11rpx); height: 410rpx; margin-bottom: 22rpx; padding: 30rpx; border-radius: 52rpx; background: var(--hue); color: var(--on); display: flex; flex-direction: column; animation: rise .45s cubic-bezier(.2, 1.3, .4, 1) backwards; transition: transform .15s; }
.pressed { transform: scale(.96); }
.name { font-size: 48rpx; line-height: 1.1; white-space: nowrap; }
.people { margin-top: 8rpx; font-size: 26rpx; font-weight: 700; opacity: .85; }
.art { position: absolute; right: 26rpx; bottom: 0; width: 290rpx; height: 290rpx; }
.wide { width: 100%; height: 400rpx; padding: 40rpx; }
.wide .name { font-size: 104rpx; letter-spacing: -4rpx; }
.en .name { font-size: 42rpx; letter-spacing: -1rpx; }
.en .wide .name { width: 330rpx; font-size: 92rpx; line-height: 1; white-space: normal; }
.wide .blurb { width: 300rpx; margin-top: 14rpx; font-size: 28rpx; font-weight: 600; line-height: 1.45; }
.wide .people { margin-top: 14rpx; }
.wide .art { right: 6rpx; width: 372rpx; height: 400rpx; }
.foot { display: block; text-align: center; padding: 20rpx 0; font-size: 24rpx; font-weight: 500; opacity: .55; }
@keyframes hop { 0%, 60%, 100% { transform: none; } 75% { transform: translateY(-34rpx) rotate(-14deg); } 88% { transform: translateY(0) rotate(4deg); } }
@keyframes rise { from { transform: translateY(80rpx) scale(.92); } }
</style>
