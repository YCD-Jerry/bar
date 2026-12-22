<template>
  <!-- 俯视的一张卡座：桌子在中间，座位绕一圈。坐了人的是酒搭子，空位留着圆坑。 -->
  <view class="wrap" :style="{ width: box.w + 'rpx', height: box.h + 'rpx' }">
    <view class="top" :style="topStyle">
      <text class="disp big" :class="{ lg: large }">{{ headline }}</text>
      <text class="small">{{ joined }} / {{ max }} 人</text>
    </view>
    <view
      v-for="(s, i) in seats" :key="i" class="seat" :class="{ vacant: i >= joined, next: i === joined && open }"
      :style="{ left: s.x + 'rpx', top: s.y + 'rpx', width: box.seat + 'rpx', height: box.seat + 'rpx', animationDelay: i * 45 + 'ms' }"
    >
      <Mate v-if="i < joined" :index="seed + i * 5" :size="box.seat" />
      <text v-else-if="i === joined && open" class="disp you" :class="{ lg: large }">你</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Mate from './Mate.vue';

const props = withDefaults(defineProps<{ joined: number; max: number; min: number; seed?: number; large?: boolean; open?: boolean }>(), { seed: 0, large: false, open: true });

// 座位排在一条跑道形的线上：直边长 L，两端半圆半径 R
const box = computed(() => {
  const [L, R, seat] = props.large ? [250, 158, 116] : [310, 118, 90];
  return { L, R, seat, w: L + 2 * R + seat, h: 2 * R + seat };
});
const seats = computed(() => {
  const { L, R, seat } = box.value;
  const total = 2 * L + 2 * Math.PI * R;
  return Array.from({ length: props.max }, (_, i) => {
    let d = (i / props.max) * total;
    let x: number, y: number;
    if (d < L) { x = R + d; y = 0; }
    else if ((d -= L) < Math.PI * R) { x = R + L + R * Math.sin(d / R); y = R - R * Math.cos(d / R); }
    else if ((d -= Math.PI * R) < L) { x = R + L - d; y = 2 * R; }
    else { d -= L; x = R - R * Math.sin(d / R); y = R + R * Math.cos(d / R); }
    return { x: Math.round(x), y: Math.round(y), seat };
  });
});
const topStyle = computed(() => {
  const inset = box.value.seat + 6;
  return { left: inset + 'rpx', top: inset + 'rpx', right: inset + 'rpx', bottom: inset + 'rpx' };
});
const headline = computed(() => {
  if (!props.open) return '满座';
  if (props.joined < props.min) return `差 ${props.min - props.joined} 人成局`;
  return props.joined < props.max ? `还剩 ${props.max - props.joined} 座` : '满座';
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
.you { font-size: 44rpx; line-height: 1; &.lg { font-size: 56rpx; } }
@keyframes sit { from { transform: translateY(-40rpx) scale(.3); opacity: 0; } }
@keyframes call { 0%, 100% { transform: scale(.86); } 50% { transform: scale(1.04); } }
</style>
