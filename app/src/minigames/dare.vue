<template>
  <GameShell id="dare" ref="shell">
    <view class="stake">
      <image v-for="n in 3" :key="n" class="cup" :class="{ off: n > stake }" :src="`/static/art/${n <= stake && stake === 3 ? 'shot-sweat' : 'shot'}.svg`" mode="aspectFit" />
    </view>
    <text :key="stake" class="pop stake-t">{{ t('现在的赌注：{n} 口', { n: stake }) }}</text>
    <Card :key="cardKey" class="face" art="flame" :kicker="t('敢不敢……')" :text="text" />
    <view class="swap" @click="next">{{ t('换一张') }}</view>
    <template #dock>
      <view class="mg-btn" hover-class="mg-btn-hover" @click="answer(false)">{{ t('认罚') }}</view>
      <view class="mg-btn main" hover-class="mg-btn-hover" @click="answer(true)">{{ t('做到了') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 敢不敢：做到了给下一位加注，认罚的喝掉赌注。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import GameShell from './components/GameShell.vue';
import Card from './components/Card.vue';
import { createDeck, nextStake } from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';

const shell = ref<ShellRef>();
const deck = createDeck(content().DARES);
const text = ref<string>(deck.draw());
const stake = ref(1);
const cardKey = ref(0);

function next() {
  text.value = deck.draw();
  cardKey.value++;
  tap();
}
function answer(done: boolean) {
  const n = stake.value;
  stake.value = nextStake(n, done);
  if (done) return next();
  thud();
  shell.value?.flash({ title: t('认罚了'), art: 'shot-sweat', lines: [t('喝 {n} 口', { n }), t('赌注重新从一口开始')], onClose: next });
}
</script>

<style lang="scss" scoped>
.stake { display: flex; }
.cup { width: 118rpx; height: 118rpx; margin: 0 8rpx; transition: opacity .2s, transform .3s cubic-bezier(.2, 1.8, .4, 1); &.off { opacity: .3; transform: scale(.76); } }
.stake-t { margin: 6rpx 0 26rpx; font-size: 40rpx; animation: mg-pop .3s cubic-bezier(.2, 1.8, .4, 1); }
.swap { margin-top: 24rpx; padding: 16rpx 44rpx; border-radius: 999rpx; background: rgba(17, 17, 20, .14); font-size: 30rpx; font-weight: 700; }
.short .face { min-height: 480rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
