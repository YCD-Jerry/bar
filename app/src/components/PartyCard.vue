<template>
  <view class="card party" @click="go">
    <view class="row">
      <text class="status" :class="party.status">{{ PARTY_STATUS[party.status] }}</text>
      <text class="when">{{ time(party.startAt) }}</text>
    </view>
    <view class="title">{{ party.title }}</view>
    <view class="muted line">{{ party.bar?.name }} · {{ party.bar?.district }} · {{ party.tableType }}</view>
    <view class="row bottom">
      <view class="price-box">
        <text class="yen">¥</text><text class="price num big">{{ yuan(party.userPrice) }}</text><text class="muted"> /人</text>
      </view>
      <view class="seats">
        <text class="num seat-n">{{ party.joinedCount }}</text><text class="muted">/{{ party.maxPeople }} 人 · {{ party.minPeople }} 人成局</text>
      </view>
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
.title { font-size: 36rpx; font-weight: 900; margin-top: 18rpx; letter-spacing: -1rpx; }
.when { font-size: 24rpx; font-weight: 800; color: $ink; }
.line { margin-top: 8rpx; }
.bottom { margin-top: 22rpx; align-items: flex-end; }
.yen { color: $price; font-weight: 900; font-size: 28rpx; }
.big { font-size: 52rpx; line-height: 1; }
.seat-n { font-size: 40rpx; }
.status {
  font-size: 22rpx; font-weight: 900; padding: 6rpx 18rpx; border-radius: 999rpx; background: $blue; color: $white;
  &.full { background: $yellow; color: $ink; }
  &.confirmed { background: $teal; }
  &.cancelled, &.finished { background: #c9cad1; }
}
.bar-bg { height: 16rpx; background: $paper; border-radius: 16rpx; margin-top: 18rpx; overflow: hidden; }
.bar-fg { height: 100%; background: $pink; border-radius: 16rpx; }
</style>
