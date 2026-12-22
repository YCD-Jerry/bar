<template>
  <GameShell id="dice">
    <view class="mg-stepper">
      <view class="mg-round" @click="setCount(count - 1)">−</view>
      <text class="mg-stepper-val">{{ count }}</text>
      <view class="mg-round" @click="setCount(count + 1)">+</view>
    </view>
    <text class="mg-label">{{ t('颗骰子') }}</text>

    <view class="table">
      <view class="tray">
        <view v-for="(v, i) in dice" :key="i" class="die" :class="{ red: v === 1 || v === 4 }" :style="{ transform: `rotate(${tilt[i]}deg)` }">
          <view v-for="n in 9" :key="n" class="pip" :class="{ on: visible && PIPS[v].includes(n - 1) }" />
        </view>
      </view>
      <view class="cup" :class="{ shaking, open: !covered, peek: covered && peeking }"><image class="cup-i" src="/static/art/cup.svg" mode="aspectFit" /></view>
    </view>

    <view class="result">
      <template v-if="!covered">
        <text class="pop sum">{{ t('{n} 点', { n: summary.sum }) }}</text>
        <text class="mg-label">{{ t(summary.pattern, { n: Math.max(...summary.counts) }) }}</text>
      </template>
      <text v-else class="mg-hint">{{ t(shaking ? '摇着呢' : '按住「偷看」掀开一条缝，别让旁边人看见。') }}</text>
    </view>
    <template #dock>
      <view class="mg-btn" :class="{ off: !covered || shaking }" @touchstart.prevent="peeking = true" @touchend="peeking = false" @touchcancel="peeking = false" @mousedown="peeking = true" @mouseup="peeking = false" @mouseleave="peeking = false">{{ t('偷看') }}</view>
      <view class="mg-btn" :class="{ off: shaking }" hover-class="mg-btn-hover" @click="covered = !covered">{{ t(covered ? '开盅' : '盖上') }}</view>
      <view class="mg-btn main" :class="{ off: shaking }" hover-class="mg-btn-hover" @click="shake">{{ t('摇') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 骰盅：1–6 颗骰子，盖盅 / 按住偷看 / 开盅。
// 后续可接 uni.onAccelerometerChange 做真·摇一摇。
import { t } from '@/utils/i18n';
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
const newTilt = () => Array.from({ length: MAX_DICE }, () => Math.round(Math.random() * 28 - 14));
const tilt = ref(newTilt()); // 每颗骰子落得歪一点，不像排队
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
    if (++n >= 12) {
      clearInterval(timer);
      dice.value = rollDice(count.value);
      tilt.value = newTilt();
      shaking.value = false;
    }
  }, 80);
}

onUnload(() => clearInterval(timer));
</script>

<style lang="scss" scoped>
.table { position: relative; width: 640rpx; height: 560rpx; margin-top: 20rpx; }
.tray { position: absolute; left: 50rpx; right: 50rpx; bottom: 30rpx; height: 330rpx; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; }
.die { width: 138rpx; height: 138rpx; margin: 10rpx 14rpx; padding: 20rpx; box-sizing: border-box; border-radius: 38rpx; background: #fff; display: flex; flex-wrap: wrap; box-shadow: inset -8rpx -12rpx 0 #c9d4ff; }
.pip { width: 24rpx; height: 24rpx; margin: 4rpx; border-radius: 50%; &.on { background: #111114; } }
.die.red .pip.on { background: #ff4b2b; }
.cup { position: absolute; left: 0; right: 0; bottom: 0; transition: transform .42s cubic-bezier(.3, 1.3, .5, 1); transform-origin: 96% 96%;
  &.open { transform: translate(60rpx, -250rpx) rotate(24deg) scale(.5); }
  &.peek { transform: rotate(30deg); }
  &.shaking { animation: rattle .11s linear infinite alternate; }
}
.cup-i { display: block; width: 640rpx; height: 560rpx; }
.result { min-height: 170rpx; margin-top: 20rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sum { font-size: 120rpx; line-height: 1.1; }
@keyframes rattle { from { transform: translate(-16rpx, 4rpx) rotate(-5deg); } to { transform: translate(16rpx, -14rpx) rotate(5deg); } }
</style>

<style lang="scss">
@import './poster.scss';
</style>
