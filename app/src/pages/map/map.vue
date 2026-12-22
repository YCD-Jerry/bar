<template>
  <view class="page">
    <!-- 地图铺满整个屏幕，状态栏、刘海、灵动岛都压在地图上 -->
    <PanZoom ref="pan" :w="size.w" :h="size.h" :vw="stage.w" :vh="stage.h" :min="min" :max="2" :eye="eye" @rest="onRest">
      <image class="paper" src="/static/art/map.svg" />
      <image class="paper" :src="`/static/art/map-${lang}.svg`" />
        <view
          v-for="(b, i) in MAP_BARS" :key="b.key" class="shop" :class="{ on: at === i }"
          :style="{ left: b.x * k + 'px', top: b.y * k + 'px', width: b.w * k + 'px' }" @click="tap(i)"
        >
          <image class="shop-i" :src="`/static/art/${b.art}.svg`" :style="{ height: b.w * k * 1.1 + 'px', animationDelay: `-${i * 0.4}s` }" />
          <text class="disp shop-n">{{ t(b.name) }}</text>
        </view>
    </PanZoom>

    <view class="top"><view class="lid" :style="{ height: screen.top + 'px' }" /><TopBar /><text class="disp h">{{ t('酒鬼地图') }}</text></view>

    <view class="dock">
      <view class="tools">
        <text class="osm">© OpenStreetMap contributors</text>
        <view class="tool" @click="pan?.step(1.35)"><view class="bar-h" /><view class="bar-v" /></view>
        <view class="tool" @click="pan?.step(1 / 1.35)"><view class="bar-h" /></view>
      </view>
      <swiper class="deck" :current="at" previous-margin="14px" next-margin="28px" :duration="320" @change="at = $event.detail.current">
        <swiper-item v-for="(b, i) in MAP_BARS" :key="b.key">
          <view class="venue" @click="at = i">
            <view class="info">
              <image class="pic" :src="`/static/art/${b.art}.svg`" mode="aspectFit" />
              <view class="col">
                <text class="disp name">{{ t(b.name) }}</text>
                <text class="blurb">{{ t(b.blurb) }}</text>
                <text class="soft">{{ t('{district}，{address}', { district: t(b.district), address: t(b.address) }) }}</text>
                <text v-if="b.openHours" class="soft">{{ hours(t(b.openHours)) }}</text>
              </view>
            </view>
            <view class="acts">
              <button class="btn act" @click.stop="navigate(b)">{{ t('带我过去') }}</button>
              <button v-if="live(b)" class="btn-ghost act" @click.stop="goBar(b)">{{ live(b)!.openParties ? t('{n} 桌在等人', { n: live(b)!.openParties! }) : t('看看这家') }}</button>
            </view>
          </view>
        </swiper-item>
      </swiper>
    </view>
  </view>
</template>

<script setup lang="ts">
import { lang, t } from '@/utils/i18n';
import { computed, nextTick, ref, watch } from 'vue';
import { onReady, onShow } from '@dcloudio/uni-app';
import PanZoom from '@/components/PanZoom.vue';
import TopBar from '@/components/TopBar.vue';
import { api } from '@/api';
import type { Bar } from '@/api/types';
import { MAP_BARS, MAP_STOPS, type MapBar } from '@/utils/drunk-map';
import { MAP_H, MAP_W } from '@/utils/map-projection';
import { hours } from '@/utils/format';
import { say, screen } from '@/utils/screen';
import { track } from '@/utils/track';

// 一屏横着看 620 个画面单位，最小缩到刚好盖满屏幕
const k = Math.max(screen.w / 620, screen.h / MAP_H);
const size = { w: MAP_W * k, h: MAP_H * k };
const stage = ref({ w: screen.w, h: screen.h });
const min = computed(() => Math.max(stage.value.w / size.w, stage.value.h / size.h, 0.4));
/** 能看清的那块地图的中心：上面让出标题，下面让出卡片 */
const eye = computed(() => ({ x: stage.value.w / 2, y: (screen.top + 60 + stage.value.h - 250) / 2 }));
const pan = ref<InstanceType<typeof PanZoom>>();
const look = (b: MapBar, time?: number) => pan.value?.fly(b.x * k, (b.y - b.w * 0.5) * k, undefined, time);

const bars = ref<Bar[]>([]);
const live = (b: MapBar) => bars.value.find((x) => x.name === b.name);
const at = ref(0);
function tap(i: number) {
  if (pan.value?.dragged()) return;
  if (at.value === i) look(MAP_BARS[i]);
  at.value = i;
}

// 拖到哪一带，就从岛里报一声站
let stop = '复兴公园';
let rest: ReturnType<typeof setTimeout> | undefined;
function onRest() {
  clearTimeout(rest);
  rest = setTimeout(() => {
    const c = { x: pan.value!.center().x / k, y: pan.value!.center().y / k };
    const far = (p: { x: number; y: number }) => Math.hypot(p.x - c.x, p.y - c.y);
    const near = MAP_STOPS.reduce((a, b) => (far(a) < far(b) ? a : b));
    if (near.name === stop || far(near) > 260) return;
    stop = near.name;
    const shops = MAP_BARS.filter((b) => far(b) < 330).length;
    say(t('{s}到了', { s: t(near.name) }), { note: shops ? t('附近有 {n} 家能去', { n: shops }) : t('附近还没标店'), art: 'mate-beer', ms: 1800 });
  }, 500);
}

watch(at, (i) => {
  look(MAP_BARS[i]);
  track('map_marker_tap', { bar: MAP_BARS[i].key });
});
onReady(() => {
  uni.createSelectorQuery().select('.page').boundingClientRect((r: any) => {
    stage.value = { w: r.width, h: r.height };
    nextTick(() => pan.value?.fly((MAP_BARS[0].x + 70) * k, (MAP_BARS[0].y - 170) * k, 1, 0));
  }).exec();
});

const goBar = (b: MapBar) => uni.navigateTo({ url: `/pages/bar/detail?id=${live(b)!.id}` });
// 复制的永远是中文地址，给司机看、贴进国内地图都用得上
const copyAddress = (b: MapBar) =>
  uni.setClipboardData({ data: `上海市${b.district}区${b.address}`, showToast: false, success: () => say(t('地址复制好了'), { note: t('贴到地图或者打车软件里'), art: b.art }) });
function navigate(b: MapBar) {
  // #ifdef H5
  // 有的内嵌页面不许弹新窗口，打不开就复制地址
  if (!window.open(`https://uri.amap.com/search?keyword=${encodeURIComponent(b.name)}&city=310000`)) copyAddress(b);
  // #endif
  // #ifndef H5
  // 后台录过坐标就直接导航；没录过时复制地址，不拿公开数据里的坐标去导航
  const known = live(b);
  if (known) uni.openLocation({ latitude: Number(known.lat), longitude: Number(known.lng), name: b.name, address: b.address });
  else copyAddress(b);
  // #endif
}

onShow(async () => {
  bars.value = await api.barMap().catch(() => []);
});
</script>

<style lang="scss" scoped>
.page { position: relative; height: calc(100vh - var(--window-bottom, 0px)); overflow: hidden; background: #3fd9c4; color: $ink; }
.paper { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.shop { position: absolute; transform: translate(-50%, -100%); }
.shop-i { display: block; width: 100%; transform-origin: 50% 94%; animation: tipsy 2.600s ease-in-out infinite alternate; }
.shop-n { position: absolute; left: 50%; top: 98%; transform: translateX(-50%); padding: 5px 11px; border-radius: 999px; background: $ink; color: $white; font-size: 14px; line-height: 1; white-space: nowrap; }
.on { z-index: 2; .shop-i { animation: hop .5s cubic-bezier(.2, 1.7, .4, 1); } .shop-n { background: $yellow; color: $ink; } }
.top { position: absolute; left: 0; right: 0; top: 0; pointer-events: none; }
/* 状态栏后面垫一层底色，时间和电量压在路网上也看得清 */
.lid { position: absolute; left: 0; right: 0; top: 0; background: #3fd9c4; opacity: .82; }
.h { display: inline-block; margin-left: 28rpx; padding: 16rpx 30rpx; border-radius: 999rpx; background: $white; font-size: 46rpx; line-height: 1; }

.dock { position: absolute; left: 0; right: 0; bottom: 14px; }
.tools { display: flex; align-items: flex-end; padding: 0 16px 10px; pointer-events: none; }
.osm { flex: none; margin-right: auto; padding: 3px 8px; border-radius: 99px; background: $white; font-size: 10px; font-weight: 600; line-height: 1.2; }
.tool { position: relative; width: 44px; height: 44px; margin-left: 8px; border-radius: 50%; background: $white; pointer-events: auto; transition: transform .15s; &:active { transform: scale(.9); } }
.bar-h, .bar-v { position: absolute; left: 13px; top: 20px; width: 18px; height: 4px; border-radius: 2px; background: $ink; }
.bar-v { transform: rotate(90deg); }
.deck { height: 176px; }
.venue { box-sizing: border-box; height: 176px; margin-right: 10px; padding: 14px 16px 14px 12px; border-radius: 28px; background: $white; display: flex; flex-direction: column; justify-content: space-between; }
.info { display: flex; align-items: center; min-height: 0; }
.pic { flex: none; width: 76px; height: 84px; margin-right: 12px; }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.name { font-size: 25px; line-height: 1.1; white-space: nowrap; }
.blurb { margin-top: 3px; font-size: 14px; font-weight: 700; line-height: 1.3; }
.soft { margin-top: 2px; font-size: 12px; font-weight: 600; line-height: 1.35; opacity: .65; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.acts { display: flex; }
.act { flex: 1; margin: 0; height: 42px; line-height: 42px; padding: 0; font-size: 17px; & + & { margin-left: 8px; } }
@keyframes tipsy { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
@keyframes hop { 0% { transform: scale(1.12, .84); } 50% { transform: translateY(-8%) scale(.95, 1.08); } 100% { transform: none; } }
</style>
