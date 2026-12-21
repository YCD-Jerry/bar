<template>
  <view class="card party" @click="go">
    <view class="row">
      <text class="title">{{ party.title }}</text>
      <text class="status" :class="party.status">{{ PARTY_STATUS[party.status] }}</text>
    </view>
    <view class="muted line">{{ party.bar?.name }} · {{ party.bar?.district }} · {{ party.tableType }}</view>
    <view class="muted line">{{ time(party.startAt) }} 开场</view>
    <view class="row bottom">
      <view>
        <text class="price">¥{{ yuan(party.userPrice) }}</text>
        <text class="muted"> /人 · 平台统一价</text>
      </view>
      <text class="muted">{{ party.joinedCount }}/{{ party.maxPeople }} 人 · {{ party.minPeople }} 人成局</text>
    </view>
    <view class="bar-bg"><view class="bar-fg" :style="{ width: pct + '%' }" /></view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { Party } from '@/api/types';
import { PARTY_STATUS, time, yuan } from '@/utils/format';

const props = defineProps<{ party: Party; organizer?: boolean }>();
const pct = computed(() => Math.min(100, Math.round((props.party.joinedCount / props.party.maxPeople) * 100)));
const go = () =>
  uni.navigateTo({ url: props.organizer ? `/organizer/detail?id=${props.party.id}` : `/pages/party/detail?id=${props.party.id}` });
</script>

<style lang="scss" scoped>
.title { font-size: 32rpx; font-weight: 700; }
.line { margin-top: 10rpx; }
.bottom { margin-top: 20rpx; }
.status { font-size: 22rpx; color: $accent; &.full, &.confirmed { color: $ok; } &.cancelled, &.finished { color: $muted; } }
.bar-bg { height: 8rpx; background: $line; border-radius: 8rpx; margin-top: 16rpx; overflow: hidden; }
.bar-fg { height: 100%; background: $accent; }
</style>
