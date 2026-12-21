<template>
  <GameShell id="truth">
    <view class="mg-seg">
      <view v-for="l in levels" :key="l.id" class="mg-seg-item" :class="{ on: l.id === level }" @click="level = l.id">{{ l.name }}</view>
    </view>
    <text class="mg-hint" style="margin-top: 20rpx">{{ levelHint }}</text>
    <view class="mg-gap" />
    <view :key="cardKey" class="card tube">
      <text class="kind">{{ kind }}</text>
      <text class="mg-mid">{{ text }}</text>
    </view>
    <view class="mg-gap" />
    <text class="mg-hint">不想答、不想做，喝一口就能跳过。</text>
    <template #dock>
      <view class="mg-btn" hover-class="mg-btn-hover" @click="draw('truth')">真心话</view>
      <view class="mg-btn main" hover-class="mg-btn-hover" @click="draw('dare')">大冒险</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 真心话大冒险：三档尺度，抽完一轮才会重复。
import { computed, ref } from 'vue';
import GameShell from './components/GameShell.vue';
import { createDeck } from './core/index.js';
import { TD_LEVELS, TD_CARDS } from './content.js';
import { tap } from './fx';

type Kind = 'truth' | 'dare';
type Deck = ReturnType<typeof createDeck>;
const levels = TD_LEVELS;
const cards = TD_CARDS as Record<string, Record<Kind, string[]>>;
const decks: Record<string, Deck> = {};

const level = ref(levels[0].id);
const kind = ref('TRUTH OR DARE');
const text = ref('选一个，抽一张');
const cardKey = ref(0);
const levelHint = computed(() => levels.find((l) => l.id === level.value)?.hint || '');

function draw(k: Kind) {
  const key = `${level.value}:${k}`;
  decks[key] = decks[key] || createDeck(cards[level.value][k]);
  kind.value = k === 'truth' ? '真心话 · TRUTH' : '大冒险 · DARE';
  text.value = decks[key].draw();
  cardKey.value++; // 换 key 重播翻牌动画
  tap();
}
</script>

<style lang="scss" scoped>
.card { width: 620rpx; min-height: 480rpx; box-sizing: border-box; padding: 48rpx 40rpx; background: #21123a; display: flex; flex-direction: column; align-items: center; justify-content: center; animation: flip .32s ease; }
.kind { font-size: 26rpx; letter-spacing: 10rpx; color: var(--hue); margin-bottom: 28rpx; }
@keyframes flip { from { transform: rotateY(90deg); opacity: 0; } }
</style>

<style lang="scss">
@import './neon.scss';
</style>
