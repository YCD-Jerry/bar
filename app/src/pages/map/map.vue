<template>
  <!-- 演示版没有地图 Key，先放占位 -->
  <view v-if="demo" class="soon"><Mate :index="7" :size="300" /><text class="disp soon-h">酒鬼地图画着呢</text><text class="soon-p">手绘上海地图素材到位后上线。</text></view>
  <view v-else class="wrap">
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
    <view class="filters">
      <text v-for="t in tags" :key="t" class="chip" :class="{ on: tag === t }" @click="pickTag(t)">{{ t || '全部' }}</text>
    </view>
    <view v-if="selected" class="card sheet" @click="goBar">
      <view class="row">
        <text class="name">{{ selected.name }}</text>
        <text class="tag" v-if="selected.openParties">{{ selected.openParties }} 个局招募中</text>
      </view>
      <view class="muted">{{ selected.district }} · {{ selected.address }} · 人均 ¥{{ yuan(selected.avgPrice) }}</view>
      <view><text v-for="t in selected.tags || []" :key="t" class="tag">{{ t }}</text></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import Mate from '@/components/Mate.vue';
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
    width: 28,
    height: 28,
    iconPath: '/static/logo.png', // TODO: UI 精修时替换为自定义点位图标（有局 / 无局两种）
    callout: { content: b.openParties ? `${b.name} · ${b.openParties}局` : b.name, display: 'BYCLICK', padding: 6, borderRadius: 6 },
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
.soon { min-height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.soon-h { font-size: 64rpx; margin-top: 24rpx; }
.soon-p { margin-top: 10rpx; font-weight: 600; opacity: .65; }
.wrap { position: relative; height: 100vh; }
.map { width: 100%; height: 100%; }
.filters { position: absolute; top: 20rpx; left: 20rpx; right: 20rpx; white-space: nowrap; overflow-x: auto; }
.chip { display: inline-block; padding: 10rpx 24rpx; margin-right: 12rpx; border-radius: 999rpx; background: $white; color: $ink; font-weight: 800; box-shadow: 0 6rpx 20rpx rgba(17, 17, 20, .12); &.on { background: $ink; color: $white; } }
.sheet { position: absolute; left: 0; right: 0; bottom: 20rpx; }
.name { font-size: 34rpx; font-weight: 900; }
.sheet { box-shadow: 0 12rpx 40rpx rgba(17, 17, 20, .15); }
</style>
