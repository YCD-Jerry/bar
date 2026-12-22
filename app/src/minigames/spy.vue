<template>
  <GameShell id="spy" ref="shell">
    <!-- 1. 选人数 -->
    <template v-if="phase === 'setup'">
      <view class="crowd">
        <image v-for="i in count" :key="i" class="crowd-i" :src="mateSrc(i - 1)" mode="aspectFit" />
      </view>
      <view class="mg-stepper" style="margin: 24rpx 0 10rpx">
        <view class="mg-round" @click="setCount(count - 1)">−</view>
        <text class="mg-stepper-val">{{ count }} 人</text>
        <view class="mg-round" @click="setCount(count + 1)">+</view>
      </view>
      <text class="mg-hint">{{ setupInfo }}</text>
    </template>

    <!-- 2. 传手机：每位玩家对应一个酒搭子，比记号码容易 -->
    <template v-else-if="phase === 'pass'">
      <text class="mg-label">把手机给</text>
      <image :key="viewing" class="who" :src="mateSrc(viewing)" mode="aspectFit" />
      <text class="mg-big pop name">{{ mateAt(viewing).name }}</text>
      <text class="mg-hint">第 {{ viewing + 1 }} 位。确认没人偷看再往下点。</text>
    </template>

    <!-- 3. 看词 -->
    <template v-else-if="phase === 'reveal' && current">
      <view class="paper">
        <image class="paper-i" :src="mateSrc(viewing)" mode="aspectFit" />
        <text class="mg-label">{{ mateAt(viewing).name }}的词</text>
        <text class="pop secret">{{ current.role === 'blank' ? '白板' : current.word }}</text>
        <text class="mg-hint">{{ current.role === 'blank' ? '你没有词，听别人怎么说，混过去。' : '记住它，别念出来。' }}</text>
      </view>
    </template>

    <!-- 4. 投票 -->
    <template v-else-if="state">
      <text class="pop vote-h">谁在演？</text>
      <text class="mg-hint" style="margin: 6rpx 0 30rpx">每人一句话描述自己的词，投完票点被投出去的人。</text>
      <view class="seats">
        <view v-for="(p, i) in state.players" :key="i" class="seat" :class="{ out: !p.alive, bad: !p.alive && p.role !== 'civilian' }" @click="p.alive && out(i)">
          <image class="seat-i" :src="mateSrc(i)" mode="aspectFit" />
          <text class="seat-t">{{ p.alive ? mateAt(i).name : ROLE_NAME[p.role] }}</text>
        </view>
      </view>
    </template>

    <template #dock>
      <view v-if="phase === 'setup'" class="mg-btn main" hover-class="mg-btn-hover" @click="start">发词</view>
      <view v-else-if="phase === 'pass'" class="mg-btn main" hover-class="mg-btn-hover" @click="phase = 'reveal'">我是{{ mateAt(viewing).name }}，看词</view>
      <view v-else-if="phase === 'reveal'" class="mg-btn main" hover-class="mg-btn-hover" @click="nextPlayer">{{ isLast ? '记住了，开始' : '记住了，传下去' }}</view>
      <view v-else class="mg-btn" hover-class="mg-btn-hover" @click="phase = 'setup'">重新开局</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 谁是卧底：选人数 → 传手机看词 → 投票出局 → 判胜负。
import { computed, ref } from 'vue';
import GameShell from './components/GameShell.vue';
import { deal, eliminate, winner, recommendedSetup, pick, MIN_PLAYERS, MAX_PLAYERS } from './core/index.js';
import { SPY_PAIRS } from './content.js';
import { mateAt, mateSrc } from '@/utils/mates';
import { tap, thud, type ShellRef } from './fx';

type Role = 'civilian' | 'undercover' | 'blank';
const ROLE_NAME: Record<string, string> = { civilian: '平民', undercover: '卧底', blank: '白板' };

const shell = ref<ShellRef>();
const phase = ref<'setup' | 'pass' | 'reveal' | 'vote'>('setup');
const count = ref(6);
const viewing = ref(0);
const state = ref<ReturnType<typeof deal> | null>(null);

const current = computed(() => state.value?.players[viewing.value]);
const isLast = computed(() => !!state.value && viewing.value === state.value.players.length - 1);
const aliveCount = computed(() => state.value?.players.filter((p) => p.alive).length || 0);
const setupInfo = computed(() => {
  const r = recommendedSetup(count.value);
  return `${count.value} 人局：${r.undercovers} 个卧底${r.blanks ? `，${r.blanks} 个白板` : ''}，其余是平民。`;
});

function setCount(v: number) {
  count.value = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, v));
}
function start() {
  state.value = deal({ playerCount: count.value, pair: pick(Math.random, SPY_PAIRS) });
  viewing.value = 0;
  phase.value = 'pass';
}
function nextPlayer() {
  if (isLast.value) {
    phase.value = 'vote';
  } else {
    viewing.value++;
    phase.value = 'pass';
  }
}
function out(i: number) {
  if (!state.value) return;
  const role = state.value.players[i].role as Role;
  const next = eliminate(state.value, i);
  state.value = next;
  const w = winner(next);
  if (w) {
    thud();
    shell.value?.flash({
      title: w === 'civilians' ? '平民赢' : '卧底赢',
      hue: w === 'civilians' ? 'cyan' : 'pink',
      art: w === 'civilians' ? `mate-${mateAt(i).key}` : 'mate-spy',
      lines: [
        `${mateAt(i).name}是${ROLE_NAME[role]}`,
        `平民是「${next.civilianWord}」，卧底是「${next.undercoverWord}」`,
        w === 'civilians' ? '卧底和白板喝' : '平民喝',
      ],
      onClose: () => (phase.value = 'setup'),
    });
  } else {
    tap();
    shell.value?.flash({
      title: ROLE_NAME[role],
      hue: role === 'civilian' ? 'violet' : 'coral',
      art: `mate-${mateAt(i).key}`,
      midway: true,
      lines: [role === 'civilian' ? `冤枉${mateAt(i).name}了，继续` : `${mateAt(i).name}露馅了，继续`],
    });
  }
}
</script>

<style lang="scss" scoped>
.crowd { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-end; width: 640rpx; min-height: 480rpx; }
.crowd-i { width: 172rpx; height: 172rpx; margin: 0 -8rpx -14rpx; animation: mg-pop .35s cubic-bezier(.2, 1.7, .4, 1); }
.who { width: 440rpx; height: 440rpx; margin-top: 16rpx; animation: mg-pop .42s cubic-bezier(.2, 1.7, .4, 1); }
.name { font-size: 180rpx; }
.paper { position: relative; width: 640rpx; box-sizing: border-box; padding: 150rpx 40rpx 70rpx; border-radius: 60rpx; background: #fff; color: #111114; display: flex; flex-direction: column; align-items: center; animation: mg-pop .35s cubic-bezier(.2, 1.5, .4, 1); }
.paper-i { position: absolute; top: -130rpx; width: 260rpx; height: 260rpx; }
.secret { font-size: 150rpx; line-height: 1.2; margin: 10rpx 0 20rpx; white-space: nowrap; }
.vote-h { font-size: 120rpx; line-height: 1.1; }
.seats { display: flex; flex-wrap: wrap; justify-content: center; width: 690rpx; }
.seat { width: 156rpx; height: 196rpx; margin: 8rpx; box-sizing: border-box; padding-top: 12rpx; border-radius: 40rpx; background: #fff; color: #111114; display: flex; flex-direction: column; align-items: center; transition: transform .12s; &:active { transform: scale(.94); } &.out { background: rgba(17, 17, 20, .12); .seat-i { opacity: .3; } } &.bad { background: #111114; color: #fff; .seat-i { opacity: 1; } } }
.seat-i { width: 128rpx; height: 128rpx; }
.seat-t { font-size: 26rpx; font-weight: 700; margin-top: 4rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
