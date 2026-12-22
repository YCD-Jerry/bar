<template>
  <GameShell id="fuse" ref="shell">
    <view class="phone" :class="{ burning }"><view :key="tickKey" class="beat" :class="{ on: burning }"><image class="phone-i" :src="`/static/art/phone-${burning ? 'panic' : 'calm'}.svg`" mode="aspectFit" /></view></view>
    <text :key="topic" class="mg-mid topic">{{ topic }}</text>
    <text class="mg-hint">{{ t(burning ? '说完马上传给下一位' : '点燃后轮流说一个，说完就把手机传下去。') }}</text>
    <view class="mg-gap" />
    <view class="mg-seg" :style="{ visibility: burning ? 'hidden' : 'visible' }">
      <view v-for="p in presets" :key="p.value" class="mg-seg-item" :class="{ on: p.value === preset }" @click="preset = p.value">{{ t(p.label) }}</view>
    </view>
    <template #dock>
      <view class="mg-btn" :class="{ off: burning }" hover-class="mg-btn-hover" @click="topic = deck.draw()">{{ t('换题') }}</view>
      <view class="mg-btn main" :class="{ off: burning }" hover-class="mg-btn-hover" @click="light">{{ t(burning ? '快传' : '点燃') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 定时炸弹：看题接龙传手机，引线长度随机。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { createFuse, tickIntervalMs, createDeck, FUSE_PRESETS } from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';

const presets = Object.entries(FUSE_PRESETS).map(([value, p]) => ({ value, label: p.label }));
const deck = createDeck(content().FUSE_TOPICS);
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
  shell.value?.flash({ title: t('炸了'), hue: 'amber', art: 'bomb-panic', lines: [t('手机在谁手里，谁喝')], onClose: () => (topic.value = deck.draw()) });
}

onUnload(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.phone { &.burning { animation: sway .5s ease-in-out infinite alternate; } }
.beat.on { animation: beat .16s ease-out; }
.phone-i { width: 430rpx; height: 470rpx; }
.topic { margin: 26rpx 0 14rpx; max-width: 640rpx; animation: mg-in .22s ease-out; }
@keyframes sway { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
@keyframes beat { from { transform: scale(1.1); } }
</style>

<style lang="scss">
@import './poster.scss';
</style>
