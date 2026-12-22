<template>
  <!-- 白色大卡：左上角一张插画，中间一段大字，底下一行小字。换内容时外面换 key 就会重播翻牌。 -->
  <view class="card">
    <view class="top"><image class="corner" :src="`/static/art/${art}.svg`" mode="aspectFit" /><text v-if="kicker" class="pop kicker">{{ kicker }}</text></view>
    <text class="mg-mid text" :class="{ long: text.length > (lang === 'zh' ? 26 : 60) }">{{ text }}</text>
    <slot />
  </view>
</template>

<script setup lang="ts">
import { lang } from '@/utils/i18n';
defineProps<{ art: string; text: string; kicker?: string }>();
</script>

<style lang="scss" scoped>
.card { box-sizing: border-box; width: 630rpx; min-height: 600rpx; padding: 44rpx 48rpx 48rpx; border-radius: 60rpx; background: #fff; color: #111114; text-align: left; display: flex; flex-direction: column; animation: flip .42s cubic-bezier(.3, 1.2, .5, 1); }
.top { display: flex; align-items: center; min-height: 140rpx; margin-bottom: 34rpx; }
.corner { flex: none; width: 140rpx; height: 140rpx; margin-right: 22rpx; }
/* 卡里追加的内容贴着底，但和正文至少留一段空 */
.mg-mid.text { margin-bottom: 32rpx; }
.kicker { font-size: 44rpx; line-height: 1.15; }
.mg-mid.text { font-size: 66rpx; line-height: 1.28; &.long { font-size: 56rpx; } }
.en .mg-mid.text { font-size: 58rpx; line-height: 1.16; &.long { font-size: 50rpx; } }
@keyframes flip { from { transform: perspective(1200rpx) rotateY(95deg) scale(.86); } }
</style>

<style lang="scss">
@import '../poster.scss';
</style>
