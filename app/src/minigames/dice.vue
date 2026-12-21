<template>
  <GameShell id="dice">
    <text class="mg-label">骰子数量</text>
    <view class="mg-stepper" style="margin-top: 20rpx">
      <view class="mg-round" @click="setCount(count - 1)">−</view>
      <text class="mg-stepper-val">{{ count }}</text>
      <view class="mg-round" @click="setCount(count + 1)">+</view>
    </view>
    <view class="mg-gap" />
    <view class="tray" :class="{ shaking }">
      <view v-for="(v, i) in dice" :key="i" class="die" :class="{ hidden: !visible, red: visible && (v === 1 || v === 4) }">
        <view v-for="n in 9" :key="n" class="pip" :class="{ on: visible && PIPS[v].includes(n - 1) }" />
      </view>
    </view>
    <view class="mg-gap" />
    <view class="result">
      <text v-if="visible" class="neon sum">{{ summary.sum }}</text>
      <text class="mg-label">{{ visible ? `${summary.pattern} · 共 ${dice.length} 颗` : '盅已盖好' }}</text>
    </view>
    <text class="mg-hint">{{ covered ? '吹牛时按住"偷看"，只给自己看。' : '已开盅，所有人可见。' }}</text>
    <template #dock>
      <view class="mg-btn" :class="{ off: !covered }" @touchstart.prevent="peeking = true" @touchend="peeking = false" @touchcancel="peeking = false">偷看</view>
      <view class="mg-btn" hover-class="mg-btn-hover" @click="covered = !covered">{{ covered ? '开盅' : '盖上' }}</view>
      <view class="mg-btn main" :class="{ off: shaking }" hover-class="mg-btn-hover" @click="shake">摇</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 骰盅：1–6 颗骰子，盖盅 / 按住偷看 / 开盅。
// 后续可接 uni.onAccelerometerChange 做真·摇一摇。
import { computed, ref } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { rollDice, summarize, MAX_DICE } from './core/index.js';
import { tap } from './fx';

// 九宫格里每个点数要亮的格子（0–8）
const PIPS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

const count = ref(5);
const dice = ref<number[]>(rollDice(5));
const covered = ref(true);
const peeking = ref(false);
const shaking = ref(false);
const visible = computed(() => !covered.value || peeking.value);
const summary = computed(() => summarize(dice.value));
let timer: ReturnType<typeof setInterval> | undefined;

function setCount(v: number) {
  count.value = Math.min(MAX_DICE, Math.max(1, v));
  dice.value = rollDice(count.value);
  covered.value = true;
}
function shake() {
  clearInterval(timer);
  covered.value = true;
  peeking.value = false;
  shaking.value = true;
  let n = 0;
  timer = setInterval(() => {
    tap();
    if (++n >= 8) {
      clearInterval(timer);
      dice.value = rollDice(count.value);
      shaking.value = false;
    }
  }, 80);
}

onUnload(() => clearInterval(timer));
</script>

<style lang="scss" scoped>
.tray { display: flex; flex-wrap: wrap; justify-content: center; width: 540rpx; min-height: 340rpx; align-content: center; }
.die {
  width: 150rpx; height: 150rpx; margin: 14rpx; padding: 22rpx; box-sizing: border-box; border-radius: 36rpx;
  background: #fbf6ff; display: flex; flex-wrap: wrap;
  box-shadow: 0 0 28rpx var(--glow), inset 0 -10rpx 0 #d9cdec;
  &.hidden { background: #2c1a4a; box-shadow: inset 0 0 0 4rpx #47306b; }
}
.pip { width: 26rpx; height: 26rpx; margin: 4.500rpx; border-radius: 50%; background: transparent;
  &.on { background: #1b0f2c; }
}
.die.red .pip.on { background: #ff3b5c; }
.shaking .die { animation: mg-shake .09s linear infinite alternate; }
.result { min-height: 130rpx; display: flex; flex-direction: column; align-items: center; }
.sum { font-size: 80rpx; font-weight: 800; line-height: 1; margin-bottom: 8rpx; }
</style>

<style lang="scss">
@import './neon.scss';
</style>
