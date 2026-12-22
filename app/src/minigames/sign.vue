<template>
  <GameShell id="sign">
    <view class="preview pop" :style="paint" @click="nextColor"><text class="pre-t" :style="{ fontSize: `${Math.min(150, 560 / width)}rpx` }">{{ shown }}</text></view>
    <text class="mg-hint tip" @click="nextColor">{{ t('换个颜色') }}</text>
    <input v-model="text" class="input" :maxlength="MAX" confirm-type="done" :placeholder="t('写点什么')" placeholder-class="ph" />
    <view class="picks"><view v-for="s in signs" :key="s" class="pick" :class="{ on: s === text }" @click="text = s">{{ s }}</view></view>
    <template #dock><view class="mg-btn main" hover-class="mg-btn-hover" @click="raise">{{ t('举起来') }}</view></template>
    <template #after>
      <view v-if="up" class="full" :style="paint" @click="lower">
        <view class="turn" :style="{ width: `${screen.h}px`, height: `${screen.w}px`, marginLeft: `${-screen.h / 2}px`, marginTop: `${-screen.w / 2}px` }">
          <text class="pop big" :style="{ fontSize: `${big}px` }">{{ shown }}</text>
          <text class="low">{{ t('点一下放下') }}</text>
        </view>
      </view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 举牌：太吵的时候用手机喊话，字横着铺满屏幕。
import { t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import { screen } from '@/utils/screen';
import { hueStyle } from '@/utils/minigame-catalog.js';
import { track } from '@/utils/track';
import GameShell from './components/GameShell.vue';
import { content } from './content-pick.js';
import { tap } from './fx';

const MAX = 24;
const HUE_ORDER = ['pink', 'amber', 'cyan', 'coral', 'sky', 'violet'];
const signs = content().SIGNS;
const text = ref('');
const color = ref(0);
const up = ref(false);

const shown = computed(() => text.value.trim() || signs[0]);
const paint = computed(() => hueStyle(HUE_ORDER[color.value]));
/** 这句话有几个字宽：汉字算 1，字母、数字和空格算 0.58。 */
const width = computed(() => [...shown.value].reduce((n, c) => n + (c.charCodeAt(0) < 0x2000 ? 0.58 : 1), 0));
/** 一行放得下就尽量大，太长就分两行。 */
const big = computed(() => {
  const long = screen.h * 0.84;
  const one = long / width.value;
  const two = Math.min(screen.w * 0.36, (long / width.value) * 1.7);
  return Math.floor(Math.min(screen.w * 0.62, Math.max(one, two)));
});

function nextColor() {
  color.value = (color.value + 1) % HUE_ORDER.length;
  tap();
}
function raise() {
  up.value = true;
  uni.setKeepScreenOn({ keepScreenOn: true, fail: () => undefined });
  track('game_play', { game: 'sign' });
}
function lower() {
  up.value = false;
  uni.setKeepScreenOn({ keepScreenOn: false, fail: () => undefined });
}
onUnload(lower);
</script>

<style lang="scss" scoped>
.preview { box-sizing: border-box; width: 630rpx; height: 330rpx; padding: 0 30rpx; border-radius: 56rpx; background: var(--hue); color: var(--on); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.pre-t { line-height: 1.1; }
.tip { margin: 16rpx 0 24rpx; text-decoration: underline; text-underline-offset: 6rpx; }
.input { box-sizing: border-box; width: 630rpx; height: 116rpx; padding: 0 44rpx; border-radius: 58rpx; background: #fff; color: #111114; font-size: 40rpx; font-weight: 700; text-align: center; }
.picks { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 28rpx; max-width: 660rpx; }
.pick { margin: 0 8rpx 16rpx; padding: 18rpx 30rpx; border-radius: 999rpx; background: rgba(17, 17, 20, .12); font-size: 30rpx; font-weight: 700; &.on { background: #111114; color: #fff; } }
.full { position: fixed; left: 0; top: 0; right: 0; bottom: 0; z-index: 950; overflow: hidden; background: var(--hue); color: var(--on); animation: mg-wipe .3s ease-out; }
.turn { position: absolute; left: 50%; top: 50%; transform: rotate(90deg); display: flex; align-items: center; justify-content: center; text-align: center; }
.big { max-width: 88%; line-height: 1.08; }
.low { position: absolute; bottom: 28rpx; left: 0; right: 0; font-size: 26rpx; font-weight: 600; opacity: .6; }
</style>

<style lang="scss">
.ph { color: #9a9aa6; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
