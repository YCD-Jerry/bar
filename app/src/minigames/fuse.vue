<template>
  <GameShell id="fuse" ref="shell">
    <view :key="tickKey" class="bomb block" :class="{ tick: burning }"><text class="bomb-text pop">{{ burning ? '!' : '?' }}</text></view>
    <view class="mg-gap" />
    <text class="mg-label">本轮题目</text>
    <text class="mg-mid topic">{{ topic }}</text>
    <text class="mg-hint">{{ burning ? '说完马上传给下一位！' : '点燃后，说一个答案就把手机传下去。' }}</text>
    <view class="mg-gap" />
    <view class="mg-seg" :style="{ visibility: burning ? 'hidden' : 'visible' }">
      <view v-for="p in presets" :key="p.value" class="mg-seg-item" :class="{ on: p.value === preset }" @click="preset = p.value">{{ p.label }}</view>
    </view>
    <template #dock>
      <view class="mg-btn" :class="{ off: burning }" hover-class="mg-btn-hover" @click="topic = deck.draw()">换题</view>
      <view class="mg-btn main" :class="{ off: burning }" hover-class="mg-btn-hover" @click="light">{{ burning ? '燃烧中' : '点燃' }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 定时炸弹：看题接龙传手机，引线长度随机。
import { ref } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { createFuse, tickIntervalMs, createDeck, FUSE_PRESETS } from './core/index.js';
import { FUSE_TOPICS } from './content.js';
import { tap, thud, type ShellRef } from './fx';

const presets = Object.entries(FUSE_PRESETS).map(([value, p]) => ({ value, label: p.label }));
const deck = createDeck(FUSE_TOPICS);
const shell = ref<ShellRef>();
const preset = ref('normal');
const topic = ref<string>(deck.draw());
const burning = ref(false);
const tickKey = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;
let endAt = 0;
let total = 0;

function light() {
  total = createFuse(preset.value);
  endAt = Date.now() + total;
  burning.value = true;
  tick();
}
function tick() {
  const left = endAt - Date.now();
  if (left <= 0) return explode();
  tap();
  tickKey.value++; // 换 key 重播脉冲动画
  timer = setTimeout(tick, Math.min(left, tickIntervalMs(1 - left / total)));
}
function explode() {
  thud();
  burning.value = false;
  shell.value?.flash({ title: '嘭', lines: ['炸在谁手里，谁喝'], onClose: () => (topic.value = deck.draw()) });
}

onUnload(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.bomb.block { width: 360rpx; height: 360rpx; border-radius: 50%; background: #fff; color: #111114; display: flex; align-items: center; justify-content: center;
  &.tick { animation: tick .14s ease-out; }
}
.bomb-text { font-size: 180rpx; font-weight: 900; }
.topic { margin: 20rpx 0; max-width: 620rpx; }
@keyframes tick { from { transform: scale(1.08); } }
</style>

<style lang="scss">
@import './poster.scss';
</style>
