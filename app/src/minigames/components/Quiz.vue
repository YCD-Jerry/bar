<template>
  <GameShell :id="id" ref="shell">
    <view class="hud"><text class="mg-label">{{ t('连对') }}</text><text :key="streak" class="pop n">{{ streak }}</text></view>
    <view class="show" :class="{ hush: phase === 'idle' }">
      <image v-if="phase === 'idle'" class="cover" :src="`/static/art/game-${id}.svg`" mode="aspectFit" />
      <view v-else :key="round" class="q"><slot :q="item.q" /></view>
    </view>
    <view class="time"><view v-if="phase === 'ask'" :key="round" class="time-f" /></view>
    <text class="mg-hint line">{{ line }}</text>
    <view class="opts" :class="{ ghost: phase === 'idle' }">
      <view v-for="(o, i) in options" :key="i" class="pop opt" :class="{ right: phase === 'right' && i === answer, faded: phase === 'right' && i !== answer, long: o.length > (lang === 'zh' ? 6 : 13) }" hover-class="mg-btn-hover" @click="choose(i)">{{ phase === 'idle' ? '?' : o }}</view>
    </view>
    <template #dock>
      <view class="mg-btn main" :class="{ off: phase === 'ask' }" hover-class="mg-btn-hover" @click="ask">{{ t({ idle: '开始', ask: '选一个', right: '对了，传给下一位' }[phase]) }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 四选一抢答：十秒一题，答对传手机，答错或超时喝一口。表情猜词和猜国旗共用。
import { lang, t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onHide, onUnload } from '@dcloudio/uni-app';
import GameShell from './GameShell.vue';
import { createDeck, makeQuiz } from '../core/index.js';
import { tap, thud, type ShellRef } from '../fx';

type Item = { q: string; a: string; group?: string };
const props = defineProps<{ id: string; bank: Item[]; prompt: string }>();

const LIMIT = 10000;
const shell = ref<ShellRef>();
const deck = createDeck(props.bank);
const phase = ref<'idle' | 'ask' | 'right'>('idle');
const item = ref<Item>(props.bank[0]);
const options = ref<string[]>(['', '', '', '']);
const answer = ref(0);
const streak = ref(0);
const round = ref(0);
const line = computed(() => t(phase.value === 'idle' ? '下一位拿好手机，再点开始。' : props.prompt));
let timer: ReturnType<typeof setTimeout> | undefined;

function ask() {
  item.value = deck.draw();
  ({ options: options.value, answer: answer.value } = makeQuiz(props.bank, item.value));
  round.value++;
  phase.value = 'ask';
  tap();
  timer = setTimeout(() => miss(t('时间到')), LIMIT);
}
function choose(i: number) {
  if (phase.value !== 'ask') return;
  if (i !== answer.value) return miss(t('答错了'));
  clearTimeout(timer);
  streak.value++;
  phase.value = 'right';
  tap();
}
function miss(title: string) {
  clearTimeout(timer);
  thud();
  const n = streak.value;
  phase.value = 'idle';
  streak.value = 0;
  const lines = [t('答案是：{a}', { a: item.value.a }), t('这口归你')];
  if (n) lines.push(t('连对停在 {n} 题', { n }));
  shell.value?.flash({ title, art: 'shot-sweat', lines, stats: { score: n } });
}
// 切出去时这一题作废，不罚
const halt = () => {
  clearTimeout(timer);
  if (phase.value === 'ask') phase.value = 'idle';
};
onHide(halt);
onUnload(halt);
</script>

<style lang="scss" scoped>
.hud { display: flex; align-items: center; }
.n { margin-left: 16rpx; font-size: 76rpx; line-height: 1; animation: mg-pop .3s cubic-bezier(.2, 1.8, .4, 1); }
.show { width: 630rpx; height: 420rpx; margin-top: 16rpx; border-radius: 60rpx; background: #fff; display: flex; align-items: center; justify-content: center; &.hush { background: transparent; } }
.short .show { height: 340rpx; }
.cover { width: 420rpx; height: 420rpx; }
.short .cover { width: 340rpx; height: 340rpx; }
.q { animation: mg-in .25s ease-out; }
.time { width: 560rpx; height: 18rpx; margin-top: 24rpx; border-radius: 9rpx; overflow: hidden; background: rgba(17, 17, 20, .2); }
.time-f { height: 100%; border-radius: 9rpx; background: var(--on); transform-origin: 0 50%; animation: drain 10s linear forwards; }
.line { margin: 18rpx 0; }
.opts { display: flex; flex-wrap: wrap; justify-content: space-between; width: 630rpx; &.ghost { opacity: .3; pointer-events: none; } }
.opt { box-sizing: border-box; width: 305rpx; height: 136rpx; margin-bottom: 20rpx; padding: 0 20rpx; border-radius: 44rpx; background: #fff; color: #111114; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 46rpx; line-height: 1.1; transition: opacity .2s, transform .12s;
  &.long { font-size: 36rpx; }
  &.right { background: #111114; color: #fff; }
  &.faded { opacity: .35; }
}
.en .opt { font-size: 38rpx; &.long { font-size: 31rpx; } }
@keyframes drain { to { transform: scaleX(0); } }
</style>

<style lang="scss">
@import '../poster.scss';
</style>
