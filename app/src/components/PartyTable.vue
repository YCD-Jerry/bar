<template>
  <!-- 俯视的一张卡座：桌子在中间，座位绕一圈。坐了人的是酒搭子，空位留着圆坑。 -->
  <view class="wrap" :style="{ width: box.w + 'rpx', height: box.h + 'rpx' }">
    <view class="top" :style="topStyle">
      <text class="disp big" :class="{ lg: large }">{{ headline }}</text>
      <text class="small">{{ t('{a} / {b} 人', { a: seated, b: max }) }}</text>
    </view>
    <view
      v-for="(s, i) in seats" :key="i" class="seat" :class="{ vacant: i >= seated, next: i === seated && open && invite }"
      :style="{ left: s.x + 'rpx', top: s.y + 'rpx', width: box.seat + 'rpx', height: box.seat + 'rpx', animationDelay: i * 45 + 'ms' }"
    >
      <Mate v-if="i < seated" :index="seed + i * 5" :size="box.seat" />
      <text v-else-if="i === seated && open && invite" class="disp you" :style="{ fontSize: box.seat * (lang === 'zh' ? 0.48 : 0.36) + 'rpx' }">{{ t('你') }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { lang, t } from '@/utils/i18n';
import { computed } from 'vue';
import Mate from './Mate.vue';

const props = withDefaults(defineProps<{ joined: number; /** 组局人线下约好的人：占座，但不算进成局人数 */ offline?: number; max: number; min: number; seed?: number; large?: boolean; open?: boolean; label?: string; invite?: boolean }>(), { offline: 0, seed: 0, large: false, open: true, label: '', invite: true });

const seated = computed(() => props.joined + props.offline);
// 座位排在一条跑道形的线上：直边长 L，两端半圆半径 R
const box = computed(() => {
  const [L, R, full] = props.large ? [250, 158, 116] : [310, 118, 90];
  // 人多时座位自动缩小，避免叠在一起
  const seat = Math.min(full, Math.floor((2 * L + 2 * Math.PI * R) / props.max));
  return { L, R, seat, full, w: L + 2 * R + full, h: 2 * R + full };
});
const seats = computed(() => {
  const { L, R, seat, full } = box.value;
  const pad = (full - seat) / 2;
  const total = 2 * L + 2 * Math.PI * R;
  return Array.from({ length: props.max }, (_, i) => {
    let d = (i / props.max) * total;
    let x: number, y: number;
    if (d < L) { x = R + d; y = 0; }
    else if ((d -= L) < Math.PI * R) { x = R + L + R * Math.sin(d / R); y = R - R * Math.cos(d / R); }
    else if ((d -= Math.PI * R) < L) { x = R + L - d; y = 2 * R; }
    else { d -= L; x = R - R * Math.sin(d / R); y = R + R * Math.cos(d / R); }
    return { x: Math.round(x + pad), y: Math.round(y + pad) };
  });
});
const topStyle = computed(() => {
  const inset = box.value.full + 6;
  return { left: inset + 'rpx', top: inset + 'rpx', right: inset + 'rpx', bottom: inset + 'rpx' };
});
const headline = computed(() => {
  if (props.label) return props.label; // 已成局、已取消等
  if (!props.open) return t('满座');
  if (props.joined < props.min) return t('差 {n} 人成局', { n: props.min - props.joined });
  return seated.value < props.max ? t('还剩 {n} 座', { n: props.max - seated.value }) : t('满座');
});
</script>

<style lang="scss" scoped>
.wrap { position: relative; margin: 0 auto; }
.top { position: absolute; border-radius: 999rpx; background: $white; color: $ink; display: flex; flex-direction: column; align-items: center; justify-content: center; white-space: nowrap; }
.big { font-size: 48rpx; line-height: 1.15; &.lg { font-size: 60rpx; } }
.small { font-size: 24rpx; font-weight: 700; opacity: .6; }
.top .small { margin-top: 2rpx; }
.seat { position: absolute; border-radius: 50%; display: flex; align-items: center; justify-content: center; animation: sit .42s cubic-bezier(.2, 1.7, .4, 1) backwards; }
.vacant { background: rgba(17, 17, 20, .13); transform: scale(.8); animation: none; }
.next { background: $ink; color: $white; animation: call 1.6s ease-in-out infinite; }
.you { line-height: 1; }
@keyframes sit { from { transform: translateY(-40rpx) scale(.3); opacity: 0; } }
@keyframes call { 0%, 100% { transform: scale(.86); } 50% { transform: scale(1.04); } }
</style>
