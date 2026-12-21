<template>
  <GameShell id="spy" ref="shell">
    <!-- 1. 选人数 -->
    <template v-if="phase === 'setup'">
      <text class="mg-label">几个人玩</text>
      <view class="mg-stepper" style="margin: 24rpx 0">
        <view class="mg-round" @click="setCount(count - 1)">−</view>
        <text class="mg-stepper-val">{{ count }}</text>
        <view class="mg-round" @click="setCount(count + 1)">+</view>
      </view>
      <text class="mg-hint">{{ setupInfo }}</text>
    </template>

    <!-- 2. 传手机 -->
    <template v-else-if="phase === 'pass'">
      <text class="mg-label">请把手机交给</text>
      <text class="mg-big pop">{{ viewing + 1 }} 号</text>
      <text class="mg-hint">确认周围没人偷看，再点下面的按钮。</text>
    </template>

    <!-- 3. 看词 -->
    <template v-else-if="phase === 'reveal' && current">
      <text class="mg-label">{{ viewing + 1 }} 号的词</text>
      <text class="pop secret">{{ current.role === 'blank' ? '（白板）' : current.word }}</text>
      <text class="mg-hint">{{ current.role === 'blank' ? '你没有词，听别人怎么说，混过去。' : '记住它，别念出来。' }}</text>
    </template>

    <!-- 4. 投票 -->
    <template v-else-if="state">
      <text class="mg-label">还剩 {{ aliveCount }} 人</text>
      <text class="mg-hint" style="margin: 20rpx 0 32rpx">每人一句话描述自己的词，然后投票。点被投出的人。</text>
      <view class="seats">
        <view v-for="(p, i) in state.players" :key="i" class="seat" :class="{ out: !p.alive, bad: !p.alive && p.role !== 'civilian' }" @click="p.alive && out(i)">
          <text class="seat-no">{{ i + 1 }}</text>
          <text>{{ p.alive ? '在场' : ROLE_NAME[p.role] }}</text>
        </view>
      </view>
    </template>

    <template #dock>
      <view v-if="phase === 'setup'" class="mg-btn main" hover-class="mg-btn-hover" @click="start">发词</view>
      <view v-else-if="phase === 'pass'" class="mg-btn main" hover-class="mg-btn-hover" @click="phase = 'reveal'">看我的词</view>
      <view v-else-if="phase === 'reveal'" class="mg-btn main" hover-class="mg-btn-hover" @click="nextPlayer">{{ isLast ? '记住了，开始' : '记住了，传给下一位' }}</view>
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
      hue: w === 'civilians' ? 'lime' : 'pink',
      lines: [
        `${i + 1} 号是${ROLE_NAME[role]}`,
        `平民词：${next.civilianWord}　卧底词：${next.undercoverWord}`,
        w === 'civilians' ? '卧底和白板喝' : '平民喝',
      ],
      onClose: () => (phase.value = 'setup'),
    });
  } else {
    tap();
    shell.value?.flash({
      title: `${i + 1} 号`,
      hue: role === 'civilian' ? 'violet' : 'lime',
      lines: [`是${ROLE_NAME[role]}`, role === 'civilian' ? '冤枉好人了，游戏继续' : '抓到一个，游戏继续'],
    });
  }
}
</script>

<style lang="scss" scoped>
.secret { font-size: 130rpx; line-height: 1.2; font-weight: 900; letter-spacing: 8rpx; margin: 24rpx 0; }
.seats { display: flex; flex-wrap: wrap; width: 656rpx; }
.seat { width: 144rpx; height: 144rpx; margin: 10rpx; box-sizing: border-box; border-radius: 40rpx; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 24rpx; font-weight: 800; color: #111114;
  &.out { opacity: .35; }
  &.bad { opacity: 1; background: #111114; color: #fff; }
}
.seat-no { font-size: 56rpx; font-weight: 900; line-height: 1.1; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
