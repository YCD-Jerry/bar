<template>
  <GameShell id="number" ref="shell">
    <text class="mg-label">炸弹藏在</text>
    <view class="range">
      <text class="neon num">{{ state.low + 1 }}</text>
      <text class="sep">到</text>
      <text class="neon num">{{ state.high - 1 }}</text>
    </view>
    <text class="mg-hint">{{ status }}</text>
    <text class="entry" :class="{ bad }">{{ entry || '_' }}</text>
    <view class="pad">
      <view v-for="d in 9" :key="d" class="key" hover-class="mg-btn-hover" @click="type(String(d))">{{ d }}</view>
      <view class="key" hover-class="mg-btn-hover" @click="entry = entry.slice(0, -1)">⌫</view>
      <view class="key" hover-class="mg-btn-hover" @click="type('0')">0</view>
      <view class="key ok" hover-class="mg-btn-hover" @click="submit">猜</view>
    </view>
    <template #dock>
      <view class="mg-seg" style="align-self: center">
        <view v-for="m in sizes" :key="m" class="mg-seg-item" :class="{ on: m === max }" @click="setMax(m)">1–{{ m }}</view>
      </view>
      <view class="mg-btn" hover-class="mg-btn-hover" @click="reset">重开</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 数字炸弹：轮流猜数，范围越缩越小。
import { computed, ref } from 'vue';
import GameShell from './components/GameShell.vue';
import { createNumberBomb, guess, remaining } from './core/index.js';
import { tap, thud, type ShellRef } from './fx';

const sizes = [50, 100, 200];
const shell = ref<ShellRef>();
const max = ref(100);
const state = ref(createNumberBomb({ max: 100 }));
const entry = ref('');
const bad = ref(false);
const invalidMsg = ref('');

const status = computed(() => {
  if (invalidMsg.value) return invalidMsg.value;
  const left = remaining(state.value);
  return left === 1 ? '只剩一个数了，轮到谁谁认命。' : `第 ${state.value.turns + 1} 位来猜，还剩 ${left} 个数。`;
});

function type(d: string) {
  if (entry.value.length >= 3) return;
  bad.value = false;
  invalidMsg.value = '';
  entry.value = (entry.value + d).replace(/^0+/, '');
}
function submit() {
  if (!entry.value) return;
  const said = entry.value;
  const { state: next, result } = guess(state.value, Number(said));
  entry.value = '';
  if (result === 'invalid') {
    bad.value = true;
    invalidMsg.value = `只能猜 ${state.value.low + 1} 到 ${state.value.high - 1} 之间的数。`;
    tap();
    return;
  }
  state.value = next;
  if (result === 'boom') {
    thud();
    shell.value?.flash({ title: said, hue: 'coral', lines: ['炸了！这位喝', `一共猜了 ${next.turns} 次`], onClose: reset });
  }
}
function reset() {
  state.value = createNumberBomb({ max: max.value });
  entry.value = '';
  bad.value = false;
  invalidMsg.value = '';
}
function setMax(m: number) {
  max.value = m;
  reset();
}
</script>

<style lang="scss" scoped>
.range { display: flex; align-items: baseline; justify-content: center; margin: 16rpx 0 20rpx; }
.num { font-size: 140rpx; font-weight: 800; line-height: 1; }
.sep { color: #b19fcb; font-size: 40rpx; margin: 0 28rpx; }
.entry { height: 110rpx; line-height: 110rpx; font-size: 84rpx; font-weight: 800; letter-spacing: 8rpx;
  &.bad { color: #ff3b5c; }
}
.pad { display: flex; flex-wrap: wrap; width: 660rpx; }
.key { width: 200rpx; height: 108rpx; margin: 10rpx; border-radius: 30rpx; background: #21123a; border: 1px solid #47306b; display: flex; align-items: center; justify-content: center; font-size: 48rpx; font-weight: 700; box-sizing: border-box;
  &.ok { background: var(--hue); color: #170b24; border-color: transparent; font-size: 36rpx; font-weight: 800; }
}
</style>

<style lang="scss">
@import './neon.scss';
</style>
