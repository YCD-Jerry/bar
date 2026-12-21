<template>
  <view>
    <view class="hero">
      <view class="blob b1" /><view class="blob b2" />
      <view class="hero-kicker">今晚一起喝</view>
      <view class="hero-price"><text class="yen">¥</text><text class="num">138</text><text class="per">/人</text></view>
      <view class="hero-sub">全城统一价 · 不经局头 · 不成局全额退</view>
    </view>
    <scroll-view scroll-x :show-scrollbar="false" class="filters">
      <text v-for="d in districts" :key="d" class="chip" :class="{ on: district === d }" @click="pick(d)">{{ d || '全部' }}</text>
    </scroll-view>
    <PartyCard v-for="p in list" :key="p.id" :party="p" />
    <view v-if="!loading && !list.length" class="empty">今晚还没有局，晚点再来看看～</view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import PartyCard from '@/components/PartyCard.vue';

const districts = ['', '静安', '黄浦', '徐汇', '长宁', '浦东'];
const district = ref('');
const list = ref<Party[]>([]);
const loading = ref(false);

async function load() {
  loading.value = true;
  try {
    list.value = await api.parties(district.value ? { district: district.value } : {});
  } finally {
    loading.value = false;
    uni.stopPullDownRefresh();
  }
}
function pick(d: string) {
  district.value = d;
  load();
}
onShow(load);
onPullDownRefresh(load);
</script>

<style lang="scss" scoped>
.hero { position: relative; overflow: hidden; margin: 24rpx; padding: 40rpx 36rpx 36rpx; border-radius: 40rpx; background: $blue; color: $white; }
.blob { position: absolute; border-radius: 50%; }
.b1 { width: 300rpx; height: 300rpx; right: -80rpx; top: -90rpx; background: $yellow; }
.b2 { width: 160rpx; height: 160rpx; right: 30rpx; bottom: -110rpx; background: $pink; }
.hero-kicker { position: relative; display: inline-block; font-size: 24rpx; font-weight: 900; background: $ink; color: $white; padding: 6rpx 20rpx; border-radius: 999rpx; }
.hero-price { position: relative; margin-top: 14rpx; line-height: 1; }
.hero-price .yen { font-size: 48rpx; font-weight: 900; }
.hero-price .num { font-size: 150rpx; font-weight: 900; letter-spacing: -4rpx; }
.hero-price .per { font-size: 32rpx; font-weight: 900; margin-left: 6rpx; }
.hero-sub { position: relative; margin-top: 14rpx; font-size: 26rpx; font-weight: 800; }
.filters { white-space: nowrap; padding: 4rpx 24rpx 0; }
.chip { display: inline-block; padding: 14rpx 32rpx; margin-right: 14rpx; border-radius: 999rpx; background: $card; color: $ink; font-weight: 800; &.on { background: $ink; color: $white; } }
</style>
