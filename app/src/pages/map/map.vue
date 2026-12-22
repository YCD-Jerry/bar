<template>
  <view class="page">
    <view class="head">
      <TopBar />
      <text class="disp h">酒鬼地图</text>
      <text class="p">黄浦江里流的是啤酒，拖着地图逛一圈。</text>
    </view>
    <movable-area class="stage">
      <movable-view class="canvas" direction="all" :x="pos.x" :y="pos.y" :style="{ width: size.w + 'px', height: size.h + 'px' }" @change="onMove">
        <image class="paper" src="/static/art/map.svg" />
        <text v-for="[t, x, y, r] in MAP_LABELS" :key="t" class="disp place" :style="at(x, y) + (r ? `;transform:translate(-50%, -50%) rotate(${r}deg)` : '')">{{ t }}</text>
        <view
          v-for="b in MAP_BARS" :key="b.key" class="shop" :class="{ on: picked === b }"
          :style="`${at(b.x, b.y)};width:${b.w * k}px`" @click="pick(b)"
        >
          <image class="shop-i" :src="`/static/art/${b.art}.svg`" :style="{ height: b.w * k * (380 / 350) + 'px' }" />
          <text class="disp shop-n">{{ b.name }}</text>
        </view>
      </movable-view>
    </movable-area>

    <view class="dock">
      <view v-if="picked" class="pop">
        <view class="row">
          <text class="disp name">{{ picked.name }}</text>
          <view class="x" @click="picked = null"><image class="x-i" src="/static/art/i-x.svg" mode="aspectFit" /></view>
        </view>
        <text class="blurb">{{ picked.blurb }}</text>
        <text class="soft">{{ picked.district }}，{{ picked.address }}</text>
        <text v-if="picked.openHours" class="soft">营业 {{ picked.openHours }}</text>
        <view class="acts">
          <button class="btn act" @click="navigate(picked)">带我过去</button>
          <button v-if="live" class="btn-ghost act" @click="goBar">{{ live.openParties ? `${live.openParties} 桌在等人` : '看看这家' }}</button>
        </view>
      </view>
      <template v-else>
        <view v-for="b in MAP_BARS" :key="b.key" class="chip" hover-class="pressed" @click="pick(b)"><text class="disp chip-n">{{ b.name }}</text><text class="chip-d">{{ b.district }}</text></view>
      </template>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { onReady, onShow } from '@dcloudio/uni-app';
import TopBar from '@/components/TopBar.vue';
import { api } from '@/api';
import type { Bar } from '@/api/types';
import { MAP_BARS, MAP_H, MAP_LABELS, MAP_W, type MapBar } from '@/utils/drunk-map';
import { track } from '@/utils/track';

// 画布按 rpx 铺；屏幕特别高时等比放大，保证盖满
const k = Math.max(uni.upx2px(1000) / 1000, uni.getSystemInfoSync().windowHeight / MAP_H);
const size = { w: MAP_W * k, h: MAP_H * k };
const at = (x: number, y: number) => `left:${(x / MAP_W) * 100}%;top:${(y / MAP_H) * 100}%`;

const bars = ref<Bar[]>([]);
const picked = ref<MapBar | null>(null);
const live = computed(() => bars.value.find((b) => b.name === picked.value?.name));

// movable-view 的 x、y 只在值变化时生效，所以拖动后先对齐到当前位置，再移过去
const pos = ref({ x: 0, y: 0 });
let now = { x: 0, y: 0 };
let stage = { w: 0, h: 0 };
const onMove = (e: any) => (now = { x: e.detail.x, y: e.detail.y });
/** 把画面坐标 (x, y) 移到舞台的 (50%, up) 处 */
async function look(x: number, y: number, up: number) {
  const clamp = (v: number, min: number) => Math.min(0, Math.max(min, v));
  pos.value = { ...now };
  await nextTick();
  pos.value = { x: clamp(stage.w / 2 - x * k, stage.w - size.w), y: clamp(stage.h * up - y * k, stage.h - size.h) };
}
onReady(() => {
  uni.createSelectorQuery().select('.stage').boundingClientRect((r: any) => {
    stage = { w: r.width, h: r.height };
    look(570, 930, 0.52);
  }).exec();
});

function pick(b: MapBar) {
  picked.value = b;
  look(b.x, b.y - b.w / 2, 0.36);
  track('map_marker_tap', { bar: b.key });
}
const goBar = () => uni.navigateTo({ url: `/pages/bar/detail?id=${live.value!.id}` });

const copyAddress = (b: MapBar) =>
  uni.setClipboardData({ data: `上海市${b.district}区${b.address}`, success: () => uni.showToast({ title: '地址复制好了', icon: 'none' }) });
function navigate(b: MapBar) {
  // #ifdef H5
  // 有的内嵌页面不许弹新窗口，打不开就复制地址
  if (!window.open(`https://uri.amap.com/search?keyword=${encodeURIComponent(b.name)}&city=310000`)) copyAddress(b);
  // #endif
  // #ifndef H5
  // 后台录过坐标就直接导航；没录过时不猜坐标，复制地址
  if (live.value) uni.openLocation({ latitude: Number(live.value.lat), longitude: Number(live.value.lng), name: b.name, address: b.address });
  else copyAddress(b);
  // #endif
}

onShow(async () => {
  bars.value = await api.barMap().catch(() => []);
});
</script>

<style lang="scss" scoped>
.page { height: calc(100vh - var(--window-bottom, 0px)); display: flex; flex-direction: column; background: $paper; color: $ink; position: relative; }
.head { flex: none; padding-bottom: 30rpx; }
.h { display: block; padding: 0 40rpx; font-size: 100rpx; line-height: 1.05; letter-spacing: -3rpx; }
.p { display: block; padding: 10rpx 40rpx 0; font-size: 28rpx; font-weight: 700; }
.stage { flex: 1; width: 100%; height: auto; min-height: 0; overflow: hidden; border-radius: 52rpx 52rpx 0 0; background: #3fd9c4; }
.canvas { position: absolute; }
.paper { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.place { position: absolute; transform: translate(-50%, -50%); font-size: 30rpx; line-height: 1; white-space: nowrap; }
.shop { position: absolute; transform: translate(-50%, -100%); }
.shop-i { display: block; width: 100%; transform-origin: 50% 94%; animation: tipsy 2.600s ease-in-out infinite alternate; }
.shop:nth-last-child(1) .shop-i { animation-delay: -1.300s; }
.on .shop-i { animation: hop .5s cubic-bezier(.2, 1.7, .4, 1); }
.shop-n { position: absolute; left: 50%; top: 97%; transform: translateX(-50%); padding: 12rpx 26rpx; border-radius: 999rpx; background: $ink; color: $white; font-size: 36rpx; line-height: 1; white-space: nowrap; }
.dock { position: absolute; left: 24rpx; right: 24rpx; bottom: 24rpx; display: flex; justify-content: space-between; }
.chip { box-sizing: border-box; width: calc(50% - 8rpx); display: flex; align-items: center; justify-content: space-between; padding: 30rpx 34rpx; border-radius: 44rpx; background: $white; transition: transform .15s; }
.pressed { transform: scale(.96); }
.chip-n { font-size: 38rpx; line-height: 1; white-space: nowrap; }
.chip-d { font-size: 26rpx; font-weight: 700; opacity: .65; }
.pop { flex: 1; min-width: 0; box-sizing: border-box; display: flex; flex-direction: column; padding: 36rpx; border-radius: 52rpx; background: $white; animation: up .4s cubic-bezier(.2, 1.4, .4, 1); }
.row { display: flex; align-items: center; justify-content: space-between; }
.name { font-size: 64rpx; line-height: 1.1; }
.x { flex: none; width: 72rpx; height: 72rpx; border-radius: 50%; background: $paper; display: flex; align-items: center; justify-content: center; }
.x-i { width: 30rpx; height: 30rpx; }
.blurb { margin-top: 10rpx; font-size: 30rpx; font-weight: 700; }
.soft { margin-top: 8rpx; font-size: 26rpx; font-weight: 600; opacity: .7; }
.acts { display: flex; margin-top: 26rpx; }
.act { flex: 1; margin: 0; & + & { margin-left: 16rpx; } }
@keyframes tipsy { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
@keyframes hop { 0% { transform: scale(1.12, .84); } 50% { transform: translateY(-8%) scale(.95, 1.08); } 100% { transform: none; } }
@keyframes up { from { transform: translateY(60rpx); opacity: 0; } }
</style>
