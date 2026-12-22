<template>
  <GameShell id="wheel" ref="shell">
    <view class="mg-seg">
      <view v-for="m in MODES" :key="m[0]" class="mg-seg-item" :class="{ on: m[0] === mode }" @click="spinning || (mode = m[0])">{{ t(m[1]) }}</view>
    </view>
    <view class="stage" @click="spin">
      <template v-if="mode === 'wheel'">
        <view class="disc" :style="{ transform: `rotate(${angle}deg)` }">
          <image class="disc-i" src="/static/art/wheel.svg" mode="aspectFit" />
          <view v-for="(s, i) in slots" :key="i" class="slot" :style="{ transform: `rotate(${i * 45}deg)` }"><text class="pop slot-t">{{ s[0] }}</text></view>
        </view>
        <image class="hub" src="/static/art/wheel-hub.svg" mode="aspectFit" />
      </template>
      <view v-else class="table"><image class="bottle" src="/static/art/bottle.svg" mode="aspectFit" :style="{ transform: `rotate(${turn}deg)` }" /></view>
    </view>
    <text class="mg-hint">{{ t(mode === 'wheel' ? '停在哪格，就做哪格' : '手机平放在桌子中间，瓶口指着谁就是谁') }}</text>
    <template #dock>
      <view class="mg-btn main" :class="{ off: spinning }" hover-class="mg-btn-hover" @click="spin">{{ t(spinning ? '转着呢' : '转') }}</view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 大转盘：转盘决定罚什么，瓶子决定罚谁。
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onUnload } from '@dcloudio/uni-app';
import GameShell from './components/GameShell.vue';
import { spinBottle, spinWheel } from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';

const MODES = [['wheel', '转惩罚'], ['bottle', '转瓶子']];
const SPIN_MS = 3600; // 和下面 transition 的时长一致
const slots = content().WHEEL;
const shell = ref<ShellRef>();
const mode = ref('wheel');
const angle = ref(0);
const turn = ref(0);
const spinning = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function spin() {
  if (spinning.value) return;
  spinning.value = true;
  tap();
  if (mode.value === 'bottle') {
    turn.value = spinBottle(turn.value);
    // 瓶口指着谁要让大家看见，所以不盖全屏结果
    timer = setTimeout(done, SPIN_MS);
    return;
  }
  const { index, angle: to } = spinWheel(angle.value, slots.length);
  angle.value = to;
  timer = setTimeout(() => {
    done();
    shell.value?.flash({ title: slots[index][0], hue: ['amber', 'sky', 'lime', 'pink'][index % 4], art: 'shot', lines: [slots[index][1]], stats: { mode: 'wheel' } });
  }, SPIN_MS + 250);
}
function done() {
  spinning.value = false;
  thud();
}
onUnload(() => clearTimeout(timer));
</script>

<style lang="scss" scoped>
.stage { position: relative; width: 660rpx; height: 660rpx; margin: 44rpx 0 34rpx; }
.short .stage { width: 580rpx; height: 580rpx; margin: 20rpx 0; }
.disc { position: absolute; left: 0; top: 0; right: 0; bottom: 0; transition: transform 3.6s cubic-bezier(.12, .7, .12, 1); }
.disc-i { width: 100%; height: 100%; }
.slot { position: absolute; left: 0; top: 0; right: 0; bottom: 0; text-align: center; }
.slot-t { display: block; margin-top: 62rpx; font-size: 46rpx; line-height: 1; color: #111114; }
.short .slot-t { margin-top: 52rpx; font-size: 40rpx; }
.en .slot-t { font-size: 42rpx; }
.hub { position: absolute; left: 50%; top: 50%; width: 220rpx; height: 233rpx; margin: -130rpx 0 0 -110rpx; }
.table { width: 100%; height: 100%; border-radius: 50%; background: #ffd400; display: flex; align-items: center; justify-content: center; }
.bottle { width: 200rpx; height: 550rpx; transition: transform 3.6s cubic-bezier(.12, .7, .12, 1); }
.short .bottle { height: 490rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
