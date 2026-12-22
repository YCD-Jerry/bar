<template>
  <view v-if="bar">
    <view class="card">
      <view class="title">{{ bar.name }}</view>
      <view class="muted line">{{ bar.district }} · {{ bar.address }}</view>
      <view class="muted line">营业 {{ bar.openHours }} · 人均 ¥{{ yuan(bar.avgPrice) }}</view>
      <view class="line"><text v-for="t in bar.tags || []" :key="t" class="tag">{{ t }}</text></view>
      <button class="btn-ghost nav" size="mini" @click="navigate">导航过去</button>
    </view>
    <view class="sec">正在招募的局</view>
    <PartyCard v-for="p in bar.parties" :key="p.id" :party="{ ...p, bar }" />
    <view v-if="!bar.parties.length" class="empty">暂时没有局</view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Bar, Party } from '@/api/types';
import { yuan } from '@/utils/format';
import PartyCard from '@/components/PartyCard.vue';

const bar = ref<Bar & { parties: Party[] }>();
onLoad(async (q) => (bar.value = await api.bar(Number(q?.id))));

/** 调起系统地图导航（坐标为 GCJ-02） */
const navigate = () =>
  uni.openLocation({ latitude: bar.value!.lat, longitude: bar.value!.lng, name: bar.value!.name, address: bar.value!.address });
</script>

<style lang="scss" scoped>
.title { font-size: 44rpx; font-weight: 900; }
.line { margin-top: 12rpx; }
.nav { margin-top: 20rpx; }
.sec { padding: 10rpx 32rpx 0; font-weight: 900; font-size: 34rpx; }
</style>
