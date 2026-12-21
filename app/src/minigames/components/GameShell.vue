<template>
  <view class="mg-page" :style="style">
    <view class="mg-top">
      <text class="mg-en">{{ game.en }}</text>
      <view class="mg-pill" @click="rulesOpen = true">玩法</view>
    </view>
    <view class="mg-stage"><slot /></view>
    <view class="mg-dock"><slot name="dock" /></view>

    <view v-if="rulesOpen" class="mg-mask" @click="rulesOpen = false">
      <view class="mg-sheet" @click.stop>
        <view class="mg-sheet-title">{{ game.name }} · 玩法</view>
        <view v-for="(r, i) in rules" :key="i" class="mg-rule">
          <text class="mg-rule-no">{{ i + 1 }}</text><text>{{ r }}</text>
        </view>
        <view class="mg-btn main" style="margin: 24rpx 0 0" @click="rulesOpen = false">知道了</view>
      </view>
    </view>

    <view v-if="flashState" class="mg-flash" :style="flashStyle" @click="closeFlash">
      <text class="mg-flash-title">{{ flashState.title }}</text>
      <text v-for="(l, i) in flashState.lines" :key="i" class="mg-flash-line">{{ l }}</text>
      <text class="mg-flash-tip">点任意位置继续</text>
    </view>
  </view>
</template>

<script setup lang="ts">
// 小游戏通用外壳：玩法弹层 + 全屏闪爆 + 舞台 / 底部按钮两个插槽。
import { computed, ref } from 'vue';
import { GAMES, hueStyle } from '@/utils/minigame-catalog.js';
import { RULES } from '../content.js';
import { track } from '@/utils/track';

interface FlashOptions { title: string; lines?: string[]; hue?: string; onClose?: () => void }

const props = defineProps<{ id: string }>();
const game = computed(() => GAMES.find((g) => g.id === props.id) || GAMES[0]);
const rules = computed<string[]>(() => (RULES as Record<string, string[]>)[props.id] || []);
const style = computed(() => hueStyle(game.value.hue));

const rulesOpen = ref(false);
const flashState = ref<FlashOptions | null>(null);
const flashStyle = computed(() => hueStyle(flashState.value?.hue || game.value.hue));
let shownAt = 0;

function flash(options: FlashOptions) {
  shownAt = Date.now();
  flashState.value = options;
  track('game_play', { game: props.id }); // 一局结束记一次，进数据看板
}
function closeFlash() {
  if (Date.now() - shownAt < 500) return; // 防止手快误触直接跳过
  const cb = flashState.value?.onClose;
  flashState.value = null;
  cb?.();
}

defineExpose({ flash });
</script>

<style lang="scss">
@import '../poster.scss';
</style>
