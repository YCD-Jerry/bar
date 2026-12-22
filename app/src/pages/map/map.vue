<template>
  <!-- 演示版没有地图 Key，先放占位 -->
  <view v-if="demo" class="soon">
    <Mate :index="7" :size="340" />
    <text class="disp soon-h">酒鬼地图画着呢</text>
    <text class="soon-p">手绘上海地图素材到位后上线。</text>
  </view>
  <view v-else class="page">
    <TopBar title="酒鬼地图" />
    <scroll-view scroll-x :show-scrollbar="false" class="filters">
      <text v-for="t in tags" :key="t" class="chip" :class="{ on: tag === t }" @click="pickTag(t)">{{ t || '全部' }}</text>
    </scroll-view>
    <view class="stage">
      <!-- 微信小程序 / APP 原生地图；H5 需在 manifest.json h5.sdkConfigs.maps.qqmap.key 配置腾讯地图 Key -->
      <map
        class="map"
        :latitude="center.lat"
        :longitude="center.lng"
        :scale="13"
        :markers="markers"
        show-location
        @markertap="onMarker"
        @regionchange="onRegion"
        id="barMap"
      />
      <view v-if="selected" class="pop" :style="{ background: selected.openParties ? '#ffd400' : '#ffffff' }" hover-class="pressed" @click="goBar">
        <view class="col">
          <text class="disp-dyn name">{{ selected.name }}</text>
          <text class="soft">{{ selected.district }}，{{ selected.address }}</text>
          <text class="strong">{{ selected.openParties ? `${selected.openParties} 桌在等人` : '还没人开局' }}，人均 ¥{{ yuan(selected.avgPrice) }}</text>
        </view>
        <image class="go" src="/static/art/i-go.svg" mode="aspectFit" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import Mate from '@/components/Mate.vue';
import TopBar from '@/components/TopBar.vue';
import { api } from '@/api';
import type { Bar } from '@/api/types';
import { yuan } from '@/utils/format';
import { track } from '@/utils/track';

const demo = !!import.meta.env.VITE_DEMO;
// 默认中心：人民广场（GCJ-02）
const center = ref({ lat: 31.2304, lng: 121.4737 });
const bars = ref<Bar[]>([]);
const selected = ref<Bar | null>(null);
const tags = ['', '清吧', '夜店', 'Livehouse', '精酿', '威士忌'];
const tag = ref('');

const markers = computed(() =>
  bars.value.map((b) => ({
    id: b.id,
    latitude: b.lat,
    longitude: b.lng,
    title: b.name,
    ...(b.openParties
      ? { iconPath: '/static/map/pin-on.png', width: 48, height: 60 }
      : { iconPath: '/static/map/pin.png', width: 30, height: 38 }),
    callout: { content: b.openParties ? `${b.name}，${b.openParties} 桌在等人` : b.name, display: 'BYCLICK', padding: 8, borderRadius: 14 },
  })),
);

async function load() {
  bars.value = await api.barMap(tag.value ? { tag: tag.value } : {});
}
function pickTag(t: string) {
  tag.value = t;
  selected.value = null;
  load();
}
function onMarker(e: any) {
  selected.value = bars.value.find((b) => b.id === e.detail.markerId) ?? null;
  track('map_marker_tap', { barId: e.detail.markerId });
}
function onRegion() {
  // TODO: 点位多了以后，按视野范围（minLat/maxLat/minLng/maxLng）分批加载
}
const goBar = () => uni.navigateTo({ url: `/pages/bar/detail?id=${selected.value!.id}` });

onShow(() => {
  if (demo) return;
  load();
  uni.getLocation({ type: 'gcj02', success: (r) => (center.value = { lat: r.latitude, lng: r.longitude }) });
});
</script>

<style lang="scss" scoped>
.soon { min-height: calc(100vh - var(--window-bottom, 0px)); box-sizing: border-box; padding-bottom: 60rpx; display: flex; flex-direction: column; align-items: center; justify-content: center; background: $teal; color: $ink; }
.soon-h { font-size: 72rpx; margin-top: 24rpx; }
.soon-p { margin-top: 10rpx; font-size: 30rpx; font-weight: 600; }
.page { height: calc(100vh - var(--window-bottom, 0px)); display: flex; flex-direction: column; background: $teal; color: $ink; }
.filters { flex: none; width: 100%; box-sizing: border-box; white-space: nowrap; padding: 8rpx 0 26rpx 28rpx; }
.chip { display: inline-block; padding: 14rpx 32rpx; margin-right: 12rpx; border-radius: 999rpx; background: $white; font-size: 28rpx; font-weight: 700; &.on { background: $ink; color: $white; } }
.stage { position: relative; flex: 1; min-height: 0; overflow: hidden; border-radius: 52rpx 52rpx 0 0; background: $line; }
.map { width: 100%; height: 100%; }
.pop { position: absolute; left: 24rpx; right: 24rpx; bottom: 24rpx; display: flex; align-items: center; padding: 34rpx; border-radius: 44rpx; box-shadow: 0 12rpx 40rpx rgba(17, 17, 20, .16); transition: transform .15s; }
.pressed { transform: scale(.975); }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.name { font-size: 48rpx; line-height: 1.15; }
.soft { margin-top: 8rpx; font-size: 26rpx; font-weight: 600; opacity: .7; }
.strong { margin-top: 8rpx; font-size: 30rpx; font-weight: 800; }
.go { flex: none; width: 36rpx; height: 36rpx; margin-left: 20rpx; }
</style>
