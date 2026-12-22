<template>
  <GameShell id="cheers" ref="shell">
    <view class="hud">
      <view class="hud-i"><text :key="score" class="pop n bump">{{ score }}</text><text class="mg-label">{{ t('杯') }}</text></view>
      <view class="hud-i"><text class="pop n">{{ left }}</text><text class="mg-label">{{ t('秒') }}</text></view>
    </view>
    <view class="time"><view class="time-f" :style="{ width: left * 5 + '%' }" /></view>
    <view class="grid">
      <view v-for="i in 9" :key="i" class="mat" @touchstart="hit(i - 1)" @mousedown="hit(i - 1)">
        <view class="mat-in" />
        <image v-if="playing ? target === i - 1 : i === 5" :key="'b' + score" class="beer" src="/static/art/mate-beer.svg" mode="aspectFit" />
      </view>
    </view>
    <template #dock>
      <view class="mg-btn main" :class="{ off: playing }" hover-class="mg-btn-hover" @click="start">{{ t(playing ? '快点它' : '开始') }}</view>
    </template>
    <template #after>
      <view class="board">
        <text class="pop board-h">{{ t('排行榜') }}</text>
        <view v-for="(r, i) in board" :key="r.userId" class="rank">
          <text class="pop rank-n">{{ i + 1 }}</text>
          <Mate :index="r.userId" :size="84" ring />
          <text class="rank-name">{{ r.nickname || t('酒友') }}</text>
          <text class="pop rank-s">{{ r.best }}</text>
        </view>
        <view v-if="!board.length" class="none"><Mate :index="0" :size="130" /><text class="none-t">{{ t('还没人上榜，第一名空着呢。') }}</text></view>
      </view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 手速干杯：20 秒点酒杯，成绩进排行榜。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onHide, onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import { userStore } from '@/store/user';
import Mate from '@/components/Mate.vue';
import GameShell from './components/GameShell.vue';
import { tap, type ShellRef } from './fx';

const GAME_KEY = 'cheers-tap';
const shell = ref<ShellRef>();
const score = ref(0);
const left = ref(20);
const target = ref(-1);
const playing = ref(false);
const board = ref<Array<{ userId: number; best: number; nickname: string }>>([]);
let timer: ReturnType<typeof setInterval> | undefined;

const loadBoard = async () => (board.value = await api.leaderboard(GAME_KEY));
const next = () => {
  let n = target.value;
  while (n === target.value) n = Math.floor(Math.random() * 9);
  target.value = n;
};

function start() {
  score.value = 0;
  left.value = 20;
  playing.value = true;
  next();
  timer = setInterval(() => {
    left.value -= 1;
    if (left.value <= 0) end();
  }, 1000);
}
function hit(i: number) {
  if (!playing.value || i !== target.value) return;
  score.value += 1;
  tap();
  next();
}
async function end() {
  clearInterval(timer);
  playing.value = false;
  target.value = -1;
  shell.value?.flash({ title: t('{n} 杯', { n: score.value }), art: 'game-cheers', lines: [t(score.value >= 25 ? '这手速，今晚你开酒' : '再来一把，能更快')], stats: { score: score.value } });
  if (userStore.loggedIn) {
    await api.submitScore(GAME_KEY, score.value).catch(() => undefined);
    loadBoard();
  }
}

onShow(loadBoard);
onHide(() => playing.value && end());
</script>

<style lang="scss" scoped>
.hud { display: flex; justify-content: space-between; width: 640rpx; }
.hud-i { display: flex; align-items: baseline; }
.n { font-size: 130rpx; line-height: 1; margin-right: 12rpx; }
.bump { animation: mg-in .16s ease-out; }
.time { width: 640rpx; height: 22rpx; margin: 14rpx 0 26rpx; border-radius: 22rpx; background: rgba(17, 17, 20, .14); overflow: hidden; }
.time-f { height: 100%; border-radius: 22rpx; background: #111114; transition: width 1s linear; }
.grid { display: flex; flex-wrap: wrap; justify-content: space-between; width: 670rpx; }
.mat { position: relative; width: 212rpx; height: 212rpx; margin-bottom: 16rpx; border-radius: 50%; background: rgba(255, 255, 255, .34); display: flex; align-items: center; justify-content: center; }
.mat-in { width: 148rpx; height: 148rpx; border-radius: 50%; background: rgba(17, 17, 20, .1); }
.beer { position: absolute; left: -4rpx; top: -20rpx; width: 220rpx; height: 220rpx; animation: mg-pop .16s ease-out; }
.board { padding: 44rpx 36rpx calc(60rpx + env(safe-area-inset-bottom)); border-radius: 60rpx 60rpx 0 0; background: #fff; color: #111114; }
.board-h { display: block; font-size: 64rpx; margin-bottom: 14rpx; }
.rank { display: flex; align-items: center; padding: 14rpx 0; }
.rank-n { width: 70rpx; font-size: 48rpx; }
.rank-name { flex: 1; margin-left: 22rpx; font-size: 32rpx; font-weight: 700; }
.rank-s { font-size: 56rpx; }
.none { display: flex; align-items: center; }
.none-t { margin-left: 24rpx; font-size: 30rpx; font-weight: 600; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
