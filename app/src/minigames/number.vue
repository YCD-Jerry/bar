<template>
  <GameShell id="number" ref="shell">
    <image :key="mood" class="bomb" :class="mood" :src="`/static/art/bomb-${mood}.svg`" mode="aspectFit" />
    <view class="range">
      <text :key="'l' + state.low" class="pop num">{{ state.low + 1 }}</text>
      <view class="track"><view class="fill" :style="{ left: ((state.low / max) * 100) + '%', right: (100 - ((state.high - 1) / max) * 100) + '%' }" /></view>
      <text :key="'h' + state.high" class="pop num">{{ state.high - 1 }}</text>
    </view>
    <text class="mg-hint">{{ status }}</text>
    <view class="pad">
      <view class="entry pop" :class="{ bad, idle: !entry }">{{ entry || t('猜几？') }}</view>
      <view v-for="d in 9" :key="d" class="key pop" hover-class="mg-btn-hover" @click="type(String(d))">{{ d }}</view>
      <view class="key pop small" hover-class="mg-btn-hover" @click="entry = entry.slice(0, -1)">{{ t('删') }}</view>
      <view class="key pop" hover-class="mg-btn-hover" @click="type('0')">0</view>
      <view class="key pop ok" hover-class="mg-btn-hover" @click="submit">{{ t('猜') }}</view>
    </view>
    <template #dock>
      <view class="mg-seg" style="align-self: center">
        <view v-for="m in sizes" :key="m" class="mg-seg-item" :class="{ on: m === max }" @click="setMax(m)">{{ t('到 {m}', { m }) }}</view>
      </view>
      <view class="mg-btn" hover-class="mg-btn-hover" @click="reset">{{ t('重开') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 数字炸弹：轮流猜数，范围越缩越小。
import { t } from '@/utils/i18n';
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

// 范围越小，炸弹越慌
const mood = computed(() => {
  const r = remaining(state.value) / max.value;
  return r > 0.4 ? 'calm' : r > 0.12 ? 'nervous' : 'panic';
});
const status = computed(() => {
  if (invalidMsg.value) return invalidMsg.value;
  const left = remaining(state.value);
  return left === 1 ? t('只剩一个数了，轮到谁谁认命。') : t('炸弹就在这 {n} 个数里。', { n: left });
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
    invalidMsg.value = t('只能猜 {a} 到 {b} 之间的数。', { a: state.value.low + 1, b: state.value.high - 1 });
    tap();
    return;
  }
  state.value = next;
  if (result === 'boom') {
    thud();
    shell.value?.flash({ title: said, hue: 'coral', art: 'bomb-panic', lines: [t('炸了，这位喝'), t('第 {n} 次就踩中', { n: next.turns })], onClose: reset });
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
.bomb { width: 300rpx; height: 272rpx; margin-top: -30rpx; animation: mg-pop .35s cubic-bezier(.2, 1.7, .4, 1); &.panic { animation: mg-shake .12s linear infinite alternate; } }
.range { display: flex; align-items: center; justify-content: space-between; width: 670rpx; }
.num { font-size: 150rpx; line-height: 1.05; letter-spacing: -4rpx; animation: mg-in .25s ease-out; }
.track { position: relative; flex: 1; height: 22rpx; margin: 0 26rpx; border-radius: 22rpx; background: rgba(17, 17, 20, .14); overflow: hidden; }
.fill { position: absolute; top: 0; bottom: 0; min-width: 22rpx; border-radius: 22rpx; background: #111114; transition: left .35s, right .35s; }
.pad { display: flex; flex-wrap: wrap; justify-content: space-between; width: 670rpx; margin-top: 14rpx; }
.entry { width: 100%; height: 116rpx; line-height: 116rpx; margin-bottom: 14rpx; font-size: 84rpx; &.idle { font-size: 48rpx; opacity: .4; } &.bad { opacity: .4; } }
.key { width: 214rpx; height: 104rpx; margin-bottom: 14rpx; border-radius: 36rpx; background: #fff; color: #111114; display: flex; align-items: center; justify-content: center; font-size: 58rpx; transition: transform .1s; &.small { font-size: 42rpx; } &.ok { background: #111114; color: #fff; font-size: 48rpx; } }
.short .bomb { width: 210rpx; height: 190rpx; margin-top: -40rpx; }
.short .num { font-size: 120rpx; }
.short .entry { height: 84rpx; line-height: 84rpx; margin-bottom: 8rpx; font-size: 68rpx; &.idle { font-size: 44rpx; } }
.short .key { height: 88rpx; margin-bottom: 10rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
