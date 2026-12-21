<template>
  <GameShell id="grab" ref="shell">
    <text class="mg-label">本轮口令</text>
    <text class="pop target">{{ set.trigger }}</text>
    <view class="mg-gap" />
    <text :key="wordKey" class="mg-big pop word">{{ word }}</text>
    <view class="mg-gap" />
    <text class="mg-hint">{{ running ? '盯紧了，别被假口令骗到。' : '手机放桌子中间。口令出现，掌心抓、手指逃。' }}</text>
    <view class="mg-gap" />
    <view class="mg-seg" :style="{ visibility: running ? 'hidden' : 'visible' }">
      <view v-for="s in sets" :key="s.trigger" class="mg-seg-item" :class="{ on: s.trigger === set.trigger }" @click="set = s">{{ s.trigger }}</view>
    </view>
    <template #dock>
      <view class="mg-btn" :class="{ off: running }" hover-class="mg-btn-hover" @click="randomSet">随机口令</view>
      <view class="mg-btn main" hover-class="mg-btn-hover" @click="toggle">{{ running ? '停' : '开始' }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 抓手指：手机当庄家蹦词，口令词一出全屏闪爆。
import { ref } from 'vue';
import { onHide, onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { buildRound, pick } from './core/index.js';
import { GRAB_SETS, GRAB_FILLERS } from './content.js';
import { tap, thud, type ShellRef } from './fx';

const sets = GRAB_SETS;
const shell = ref<ShellRef>();
const set = ref(sets[0]);
const word = ref('准备');
const wordKey = ref(0);
const running = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function show(text: string) {
  word.value = text;
  wordKey.value++; // 换 key 重新触发入场动画
}
function randomSet() {
  set.value = pick(Math.random, sets);
}
function stop() {
  clearTimeout(timer);
  running.value = false;
  show('准备');
}
function toggle() {
  if (running.value) return stop();
  running.value = true;
  const seq = buildRound({ trigger: set.value.trigger, decoys: set.value.decoys, fillers: GRAB_FILLERS });
  const countdown = ['3', '2', '1'];
  let i = 0;
  const next = () => {
    if (countdown.length) {
      show(countdown.shift() as string);
      timer = setTimeout(next, 700);
      return;
    }
    const item = seq[i++];
    timer = setTimeout(() => {
      if (item.kind === 'trigger') {
        thud();
        running.value = false;
        show(item.word);
        shell.value?.flash({ title: item.word, lines: ['抓！被抓住的喝', '一个没抓到，掌心喝'], onClose: () => show('再来') });
      } else {
        show(item.word);
        tap();
        next();
      }
    }, item.delayMs);
  };
  next();
}

onHide(stop);
onUnload(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.target { font-size: 48rpx; letter-spacing: 8rpx; margin-top: 12rpx; padding: 6rpx 36rpx; border-radius: 999rpx; background: #111114; color: #fff; }
.word { min-height: 200rpx; animation: mg-in .16s ease-out; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
