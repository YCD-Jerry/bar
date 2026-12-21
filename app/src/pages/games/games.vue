<template>
  <view>
    <view class="card">
      <view class="title">🍺 手速干杯</view>
      <view class="muted">20 秒内点中尽可能多的酒杯。成绩进入全服排行榜。</view>
      <view class="muted">（引流小游戏示例：后续可在 games/ 下按同样方式添加更多游戏）</view>
    </view>

    <view class="hud row">
      <text>得分 {{ score }}</text>
      <text>剩余 {{ left }}s</text>
    </view>
    <view class="grid">
      <view v-for="i in 9" :key="i" class="cell" :class="{ hot: target === i - 1 && playing }" @click="hit(i - 1)">
        <text v-if="target === i - 1 && playing">🍺</text>
      </view>
    </view>
    <button class="btn start" :disabled="playing" @click="start">{{ playing ? '进行中…' : '开始' }}</button>

    <view class="card">
      <view class="row"><text>排行榜</text><text class="muted">Top 50</text></view>
      <view v-for="(r, i) in board" :key="r.userId" class="row rank">
        <text>{{ i + 1 }}. {{ r.nickname || '酒友' }}</text>
        <text class="price">{{ r.best }}</text>
      </view>
      <view v-if="!board.length" class="muted">还没有人上榜</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onHide, onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import { userStore } from '@/store/user';
import { track } from '@/utils/track';

const GAME_KEY = 'cheers-tap';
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
  next();
}
async function end() {
  clearInterval(timer);
  playing.value = false;
  target.value = -1;
  uni.showToast({ title: `得分 ${score.value}`, icon: 'none' });
  track('game_play', { game: GAME_KEY, score: score.value });
  if (userStore.loggedIn) {
    await api.submitScore(GAME_KEY, score.value).catch(() => undefined);
    loadBoard();
  }
}

onShow(loadBoard);
onHide(() => playing.value && end());
</script>

<style lang="scss" scoped>
.title { font-size: 40rpx; font-weight: 900; margin-bottom: 8rpx; }
.hud { padding: 0 32rpx; font-size: 36rpx; font-weight: 900; }
.grid { display: flex; flex-wrap: wrap; padding: 16rpx; }
.cell { width: calc(33.33% - 24rpx); height: 200rpx; margin: 12rpx; border-radius: 20rpx; background: $card; display: flex; align-items: center; justify-content: center; font-size: 80rpx; &.hot { background: $yellow; transform: scale(1.04); } transition: transform .08s; }
.start { margin: 0 32rpx; }
.rank { margin-top: 16rpx; }
</style>
