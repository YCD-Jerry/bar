<template>
  <GameShell id="garden" ref="shell">
    <text class="mg-hint">{{ t('周末逛三园，逛什么园？') }}</text>
    <view :key="name" class="sign"><text class="pop kind">{{ kind }}</text><text class="pop name" :class="{ long: name.length > (lang === 'zh' ? 5 : 12) }">{{ name }}</text></view>
    <view class="post"><view :key="beat" class="hop" :class="{ on: playing, big: beat % 4 === 1 }"><image class="plant" src="/static/art/plant.svg" mode="aspectFit" /></view></view>
    <view class="beats"><view v-for="i in 4" :key="i" class="beat" :class="{ on: playing && (beat - 1) % 4 === i - 1 }" /></view>
    <text class="mg-hint">{{ playing ? t('第 {n} 个', { n: turn }) : t('四拍一个人，跟着节拍说。') }}</text>
    <template #dock>
      <template v-if="playing"><view class="mg-btn main" hover-class="mg-btn-hover" @click="stop">{{ t('卡住了') }}</view></template>
      <template v-else>
        <view class="mg-btn" hover-class="mg-btn-hover" @click="next">{{ t('换个园') }}</view>
        <view class="mg-btn main" hover-class="mg-btn-hover" @click="start">{{ t('开逛') }}</view>
      </template>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 逛三园：跟着越来越快的节拍接龙，四拍一个人。
import { lang, t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onHide, onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { BEATS_PER_TURN, beatMs, createDeck } from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';

const shell = ref<ShellRef>();
const deck = createDeck(content().GARDENS);
const [k0, n0] = deck.draw();
const kind = ref<string>(k0);
const name = ref<string>(n0);
const playing = ref(false);
const beat = ref(0);
const turn = computed(() => Math.max(1, Math.ceil(beat.value / BEATS_PER_TURN)));
let timer: ReturnType<typeof setTimeout> | undefined;

function next() {
  [kind.value, name.value] = deck.draw();
  tap();
}
function start() {
  beat.value = 0;
  playing.value = true;
  tick();
}
function tick() {
  beat.value++;
  tap();
  timer = setTimeout(tick, beatMs(turn.value - 1));
}
function halt() {
  clearTimeout(timer);
  playing.value = false;
}
function stop() {
  const said = turn.value - 1;
  halt();
  thud();
  shell.value?.flash({ title: t('卡住了'), art: 'plant', lines: [t('一共说了 {n} 个', { n: said }), t('卡住的人喝一口')], stats: { score: said }, onClose: next });
}
onHide(halt);
onUnload(halt);
</script>

<style lang="scss" scoped>
.sign { position: relative; z-index: 1; min-width: 440rpx; max-width: 640rpx; box-sizing: border-box; margin-top: 26rpx; padding: 34rpx 48rpx 42rpx; border-radius: 52rpx; background: #fff; color: #111114; display: flex; flex-direction: column; align-items: center; animation: mg-in .25s ease-out; }
.kind { padding: 6rpx 26rpx; border-radius: 999rpx; background: #111114; color: #fff; font-size: 28rpx; }
.name { margin-top: 18rpx; font-size: 120rpx; line-height: 1.1; &.long { font-size: 84rpx; } }
.en .name { font-size: 96rpx; line-height: 1; &.long { font-size: 72rpx; } }
.post { margin-top: 30rpx; }
.plant { width: 380rpx; height: 400rpx; }
.short .plant { width: 300rpx; height: 316rpx; }
.hop { transform-origin: 50% 100%; &.on { animation: hop .3s ease-out; } &.big { animation-name: hop-big; } }
.beats { display: flex; margin: 26rpx 0 20rpx; }
.beat { width: 44rpx; height: 44rpx; margin: 0 14rpx; border-radius: 50%; background: rgba(17, 17, 20, .18); &.on { background: #111114; transform: scale(1.35); } }
@keyframes hop { from { transform: scale(1.06, .9); } }
@keyframes hop-big { 0% { transform: scale(1.12, .82); } 50% { transform: translateY(-34rpx) rotate(5deg); } }
</style>

<style lang="scss">
@import './poster.scss';
</style>
