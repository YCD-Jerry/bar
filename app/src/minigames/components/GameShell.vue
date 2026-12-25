<template>
  <view class="mg-page" :class="[lang, { short: isShort, fixed }]" :style="style">
    <TopBar back :title="t(game.name)"><view class="mg-rules pop" @click="rulesOpen = true">?</view></TopBar>
    <view class="mg-stage"><slot /></view>
    <view class="mg-dock"><slot name="dock" /></view>
    <slot name="after" />

    <view v-if="rulesOpen" class="mg-mask" @click="rulesOpen = false">
      <view class="mg-sheet" @click.stop>
        <view class="mg-sheet-title">{{ t('怎么玩') }}</view>
        <view v-for="(r, i) in rules" :key="i" class="mg-rule">
          <text class="mg-rule-no">{{ i + 1 }}</text><text>{{ r }}</text>
        </view>
        <view class="mg-btn main" style="margin: 28rpx 0 0" @click="rulesOpen = false">{{ t('知道了') }}</view>
      </view>
    </view>

    <view v-if="flashState" class="mg-flash" :style="flashStyle" @click="closeFlash">
      <image class="mg-rays" src="/static/art/rays.svg" mode="aspectFit" />
      <image class="mg-confetti" src="/static/art/confetti.svg" mode="aspectFill" />
      <image v-if="flashState.art" class="mg-flash-art" :src="`/static/art/${flashState.art}.svg`" mode="aspectFit" />
      <text class="mg-flash-title" :class="{ long: flashState.title.length > 3 }">{{ flashState.title }}</text>
      <text v-for="(l, i) in flashState.lines" :key="i" class="mg-flash-line">{{ l }}</text>
      <text class="mg-flash-tip">{{ t('点一下继续') }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
// 小游戏通用外壳：导航栏、玩法弹层、全屏结果、舞台和底部按钮插槽。
import { lang, t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import TopBar from '@/components/TopBar.vue';
import { screen } from '@/utils/screen';
import { GAMES, RANKED_GAMES, hueStyle } from '@/utils/minigame-catalog.js';
import { track } from '@/utils/track';
import { content } from '../content-pick.js';
import type { FlashOptions } from '../fx';

// iPhone SE 这类矮屏放不下整套间距，压一压，保证按钮不用滚就能按到
const isShort = (screen.h - screen.top - screen.bottom) / screen.w < 1.75;

/** hue 换掉本游戏的底色，例如狼人杀的白天和黑夜；fixed 是内容长的时候只滚中间，按钮留在底下 */
const props = defineProps<{ id: string; hue?: string; fixed?: boolean }>();
const all = [...GAMES, ...RANKED_GAMES];
const game = computed(() => all.find((g) => g.id === props.id) || all[0]);
const rules = computed<string[]>(() => (content().RULES as Record<string, string[]>)[props.id] || []);
const style = computed(() => hueStyle(props.hue || game.value.hue));

const rulesOpen = ref(false);
const flashState = ref<FlashOptions | null>(null);
const flashStyle = computed(() => hueStyle(flashState.value?.hue || props.hue || game.value.hue));
let shownAt = 0;

function flash(options: FlashOptions) {
  shownAt = Date.now();
  flashState.value = options;
  if (!options.midway) track('game_play', { game: props.id, ...options.stats }); // 一局结束记一次，进数据看板
}
function closeFlash() {
  if (Date.now() - shownAt < 600) return; // 防止手快误触直接跳过
  const cb = flashState.value?.onClose;
  flashState.value = null;
  cb?.();
}

defineExpose({ flash });
</script>

<style lang="scss">
@import '../poster.scss';
</style>
