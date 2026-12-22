<template>
  <GameShell id="truth">
    <view class="mg-seg">
      <view v-for="l in levels" :key="l.id" class="mg-seg-item" :class="{ on: l.id === level }" @click="level = l.id">{{ l.name }}</view>
    </view>
    <text class="mg-hint" style="margin-top: 16rpx">{{ levelHint }}</text>

    <view v-if="!kind" class="fan">
      <view class="card pinkish l" @click="draw('truth')"><image class="mark" src="/static/art/lips.svg" mode="aspectFit" /><text class="pop back-t">{{ t('真心话') }}</text></view>
      <view class="card r" @click="draw('dare')"><image class="mark" src="/static/art/bolt.svg" mode="aspectFit" /><text class="pop back-t">{{ t('大冒险') }}</text></view>
    </view>
    <view v-else :key="cardKey" class="card face" :class="{ pinkish: kind === 'truth' }">
      <image class="corner" :src="`/static/art/${kind === 'truth' ? 'lips' : 'bolt'}.svg`" mode="aspectFit" />
      <text class="mg-mid text">{{ text }}</text>
      <text class="skip">{{ t('不想来？喝一口跳过。') }}</text>
    </view>
    <template #dock>
      <view class="mg-btn" hover-class="mg-btn-hover" @click="draw('truth')">{{ t('真心话') }}</view>
      <view class="mg-btn main" hover-class="mg-btn-hover" @click="draw('dare')">{{ t('大冒险') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 真心话大冒险：三档尺度，抽完一轮才会重复。
import { t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import GameShell from './components/GameShell.vue';
import { createDeck } from './core/index.js';
import { content } from './content-pick.js';
import { tap } from './fx';

type Kind = 'truth' | 'dare';
type Deck = ReturnType<typeof createDeck>;
const { TD_LEVELS: levels, TD_CARDS } = content();
const cards = TD_CARDS as Record<string, Record<Kind, string[]>>;
const decks: Record<string, Deck> = {};

const level = ref(levels[0].id);
const kind = ref<Kind | ''>('');
const text = ref('');
const cardKey = ref(0);
const levelHint = computed(() => levels.find((l) => l.id === level.value)?.hint || '');

function draw(k: Kind) {
  const key = `${level.value}:${k}`;
  decks[key] = decks[key] || createDeck(cards[level.value][k]);
  kind.value = k;
  text.value = decks[key].draw();
  cardKey.value++; // 换 key 重播翻牌动画
  tap();
}
</script>

<style lang="scss" scoped>
.card { box-sizing: border-box; border-radius: 60rpx; background: #fff; color: #111114; &.pinkish { background: #ff8fbf; } }
.fan { position: relative; width: 640rpx; height: 680rpx; margin-top: 40rpx; }
.fan .card { position: absolute; width: 380rpx; height: 540rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; animation: deal .5s cubic-bezier(.2, 1.4, .4, 1) backwards; }
.fan .l { left: 0; top: 90rpx; transform: rotate(-9deg); }
.fan .r { right: 0; top: 20rpx; transform: rotate(8deg); animation-delay: .08s; }
.mark { width: 230rpx; height: 230rpx; }
.back-t { font-size: 72rpx; margin-top: 20rpx; }
.face { position: relative; width: 620rpx; min-height: 680rpx; margin-top: 40rpx; padding: 190rpx 52rpx 120rpx; display: flex; align-items: center; justify-content: center; animation: flip .42s cubic-bezier(.3, 1.2, .5, 1); }
.corner { position: absolute; left: 44rpx; top: 40rpx; width: 130rpx; height: 130rpx; }
.text { font-size: 72rpx; text-align: left; width: 100%; }
.skip { position: absolute; left: 52rpx; bottom: 46rpx; font-size: 28rpx; font-weight: 600; opacity: .65; }
@keyframes deal { from { transform: translateY(700rpx) rotate(0); } }
@keyframes flip { from { transform: perspective(1200rpx) rotateY(95deg) scale(.86); } }
</style>

<style lang="scss">
@import './poster.scss';
</style>
