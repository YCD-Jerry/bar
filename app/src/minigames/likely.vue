<template>
  <GameShell id="likely" ref="shell">
    <text class="pop kicker">{{ t('谁最有可能……') }}</text>
    <text :key="text" class="mg-mid text" :class="{ dim: count }">{{ text }}</text>
    <view class="hands">
      <image v-for="h in ['a', 'b', 'c']" :key="h" class="hand" :class="[h, { up: count }]" :src="`/static/art/point-${h}.svg`" mode="aspectFit" />
      <text v-if="count" :key="count" class="pop count">{{ count }}</text>
    </view>
    <text class="mg-hint">{{ t('倒数完，一起指') }}</text>
    <template #dock>
      <view class="mg-btn" :class="{ off: count }" hover-class="mg-btn-hover" @click="next">{{ t('换一条') }}</view>
      <view class="mg-btn main wide" :class="{ off: count }" hover-class="mg-btn-hover" @click="go">{{ t('三二一，指') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 谁最有可能：读题、倒数、全场一起指。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { createDeck } from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';

const shell = ref<ShellRef>();
const deck = createDeck(content().LIKELY);
const text = ref<string>(deck.draw());
const count = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

function next() {
  text.value = deck.draw();
  tap();
}
function go() {
  count.value = 3;
  tap();
  timer = setTimeout(step, 800);
}
function step() {
  if (--count.value) {
    tap();
    timer = setTimeout(step, 800);
    return;
  }
  thud();
  shell.value?.flash({ title: t('指'), art: 'point-b', lines: [t('被指得最多的人喝一口'), t('票数一样就一起喝')], onClose: next });
}
onUnload(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.kicker { font-size: 60rpx; }
.mg-mid.text { text-wrap: balance; width: 640rpx; min-height: 260rpx; margin-top: 20rpx; font-size: 76rpx; animation: mg-in .22s ease-out; transition: opacity .2s; &.dim { opacity: .35; } }
.en .mg-mid.text { font-size: 66rpx; line-height: 1.12; }
.hands { position: relative; width: 620rpx; height: 470rpx; margin: 24rpx 0 10rpx; }
.hand { position: absolute; bottom: 0; width: 210rpx; height: 436rpx; transform-origin: 50% 0; transition: transform .25s cubic-bezier(.2, 1.4, .4, 1); }
.a { left: 0; transform: rotate(-12deg); }
.b { left: 205rpx; }
.c { right: 0; transform: rotate(12deg); }
/* 倒数时三只手往上收，中间露出数字 */
.a.up { transform: translate(-70rpx, -60rpx) rotate(24deg); }
.b.up { transform: translateY(-560rpx) scale(.6); opacity: 0; }
.c.up { transform: translate(70rpx, -60rpx) rotate(-24deg); }
.count { position: absolute; left: 0; right: 0; top: 50rpx; text-align: center; font-size: 380rpx; line-height: 1; animation: mg-pop .3s cubic-bezier(.2, 1.8, .4, 1); }
.mg-btn.wide { flex: 1.5; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
