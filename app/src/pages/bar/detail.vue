<template>
  <view v-if="bar" class="page">
    <view class="top">
      <TopBar back />
      <text class="disp-dyn name">{{ bar.name }}</text>
      <text v-if="bar.description" class="desc">{{ bar.description }}</text>
      <view v-if="bar.tags?.length" class="tags"><text v-for="t in bar.tags" :key="t" class="pill">{{ t }}</text></view>
    </view>

    <view class="facts">
      <view class="fact wide" style="background: #ffd400" hover-class="pressed" @click="navigate">
        <text class="disp f-h">{{ t('带我过去') }}</text>
        <text class="f-p">{{ where(bar) }}</text>
        <image class="f-i" src="/static/art/i-pin.svg" mode="aspectFit" />
      </view>
      <view v-if="bar.openHours" class="fact"><text class="f-l">{{ t('营业') }}</text><text class="disp f-v">{{ hours(bar.openHours) }}</text></view>
      <view v-if="bar.avgPrice" class="fact"><text class="f-l">{{ t('人均') }}</text><text class="disp f-v">¥{{ yuan(bar.avgPrice) }}</text></view>
    </view>

    <template v-if="bar.parties.length">
      <text class="disp sec">{{ t('这儿有 {n} 桌在等人', { n: bar.parties.length }) }}</text>
      <PartyCard v-for="p in bar.parties" :key="p.id" :party="{ ...p, bar }" />
    </template>
    <view v-else class="none">
      <Mate :index="8" :size="220" />
      <text class="disp none-h">{{ t('这家还没人开局') }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Bar, Party } from '@/api/types';
import Mate from '@/components/Mate.vue';
import PartyCard from '@/components/PartyCard.vue';
import TopBar from '@/components/TopBar.vue';
import { hours, where, yuan } from '@/utils/format';

const bar = ref<Bar & { parties: Party[] }>();
onLoad(async (q) => (bar.value = await api.bar(Number(q?.id))));

/** 调起系统地图导航（坐标为 GCJ-02） */
const navigate = () =>
  uni.openLocation({ latitude: Number(bar.value!.lat), longitude: Number(bar.value!.lng), name: bar.value!.name, address: bar.value!.address });
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; padding-bottom: calc(40rpx + env(safe-area-inset-bottom)); box-sizing: border-box; background: $paper; color: $ink; }
.top { padding-bottom: 96rpx; border-radius: 0 0 60rpx 60rpx; background: $pink; }
.name { display: block; padding: 20rpx 40rpx 0; font-size: 100rpx; line-height: 1.08; letter-spacing: -2rpx; }
.desc { display: block; padding: 16rpx 40rpx 0; font-size: 30rpx; font-weight: 600; line-height: 1.5; }
.tags { padding: 26rpx 40rpx 0; }
.pill { display: inline-block; margin: 0 12rpx 12rpx 0; padding: 10rpx 26rpx; border-radius: 999rpx; background: $white; font-size: 26rpx; font-weight: 700; }
.facts { display: flex; flex-wrap: wrap; justify-content: space-between; margin-top: -56rpx; padding: 0 24rpx; }
.fact { position: relative; box-sizing: border-box; width: calc(50% - 10rpx); margin-bottom: 20rpx; padding: 28rpx 32rpx; border-radius: 44rpx; background: $white; display: flex; flex-direction: column; transition: transform .15s; }
.wide { width: 100%; padding: 36rpx 150rpx 36rpx 36rpx; }
.pressed { transform: scale(.975); }
.f-h { font-size: 56rpx; line-height: 1.15; }
.f-p { margin-top: 8rpx; font-size: 28rpx; font-weight: 600; }
.f-i { position: absolute; right: 40rpx; top: 50%; width: 76rpx; height: 76rpx; margin-top: -38rpx; }
.f-l { font-size: 26rpx; font-weight: 700; opacity: .6; }
.f-v { font-size: 40rpx; line-height: 1.3; white-space: nowrap; }
.sec { display: block; padding: 34rpx 36rpx 26rpx; font-size: 48rpx; }
.none { display: flex; flex-direction: column; align-items: center; padding: 60rpx 0 80rpx; }
.none-h { margin-top: 20rpx; font-size: 48rpx; }
</style>
