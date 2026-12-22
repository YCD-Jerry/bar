<template>
  <GameShell id="grab" ref="shell">
    <view class="hand" :class="{ ready: running }"><image class="hand-i" src="/static/art/hand.svg" mode="aspectFit" /></view>
    <view class="mid">
      <text v-if="!running" class="mg-label">{{ t('看到这个词就抓') }}</text>
      <text v-else class="mg-label">{{ t('等「{w}」', { w: set.trigger }) }}</text>
      <text :key="wordKey" class="mg-big pop word" :class="{ long: shown.length > 2 }" :style="lang === 'en' ? { fontSize: Math.min(230, 1060 / shown.length) + 'rpx' } : {}">{{ shown }}</text>
      <view v-if="!running" class="mg-seg">
        <view v-for="s in sets" :key="s.trigger" class="mg-seg-item" :class="{ on: s.trigger === set.trigger }" @click="set = s">{{ s.trigger }}</view>
      </view>
    </view>
    <view class="fingers">
      <image v-for="(f, i) in ['b', 'a', 'c']" :key="f" class="finger" :class="{ nervous: running }" :src="`/static/art/finger-${f}.svg`" mode="aspectFit" :style="{ animationDelay: `-${i * 130}ms` }" />
    </view>
    <template #dock>
      <view class="mg-btn main" hover-class="mg-btn-hover" @click="toggle">{{ t(running ? '停' : '手放好，开始') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 抓手指：手机当庄家蹦词，口令词一出全屏闪爆。
import { lang, t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onHide, onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { buildRound } from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';

const { GRAB_SETS: sets, GRAB_FILLERS } = content();
const shell = ref<ShellRef>();
const set = ref(sets[0]);
const word = ref('');
// 没开始时大字就是口令本身，开始后是正在念的词
const shown = computed(() => (running.value ? word.value : set.value.trigger));
const wordKey = ref(0);
const running = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function show(text: string) {
  word.value = text;
  wordKey.value++; // 换 key 重新触发入场动画
}
function stop() {
  clearTimeout(timer);
  running.value = false;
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
        shell.value?.flash({ title: item.word, art: 'game-grab', lines: [t('被抓住的手指喝'), t('一个都没抓到，掌心喝')] });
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
.hand { height: 330rpx; margin-top: -40rpx; transition: transform .3s cubic-bezier(.3, 1.4, .5, 1); &.ready { transform: translateY(-46rpx) rotate(-3deg); } }
.hand-i { width: 380rpx; height: 440rpx; margin-top: -90rpx; }
/* 英文标题长，手往右让一让，别压住 */
.en .hand { margin-left: 100rpx; }
.mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.word { line-height: 1.2; animation: mg-in .16s ease-out; margin-bottom: 14rpx; &.long { font-size: 180rpx; } }
.fingers { display: flex; justify-content: center; height: 300rpx; margin-bottom: -24rpx; overflow: hidden; }
.finger { flex: none; width: 330rpx; height: 330rpx; margin: 0 -62rpx; &.nervous { animation: jitter .34s ease-in-out infinite alternate; } }
.short .hand { height: 270rpx; }
.short .hand-i { width: 320rpx; height: 370rpx; }
.short .fingers { height: 230rpx; }
@keyframes jitter { from { transform: translateY(0); } to { transform: translateY(16rpx); } }
</style>

<style lang="scss">
@import './poster.scss';
</style>
