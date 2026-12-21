<template>
  <view>
    <view class="hero">
      <view class="h1">透明价 · 有售后的酒吧拼座</view>
      <view class="muted">统一 ¥138/人，不经局头，不被乱加价</view>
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
.hero { padding: 40rpx 32rpx 10rpx; }
.h1 { font-size: 40rpx; font-weight: 800; margin-bottom: 8rpx; }
.filters { white-space: nowrap; padding: 20rpx 24rpx 0; }
.chip { display: inline-block; padding: 10rpx 28rpx; margin-right: 16rpx; border-radius: 999rpx; background: $card; color: $muted; &.on { background: $accent; color: #1a1206; } }
</style>
