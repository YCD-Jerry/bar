<template>
  <view>
    <view v-for="o in list" :key="o.id" class="card" @click="go(o.orderNo)">
      <view class="row">
        <text class="title">{{ o.party?.title }}</text>
        <text class="st">{{ ORDER_STATUS[o.status] }}</text>
      </view>
      <view class="muted line">{{ o.party?.bar?.name }} · {{ o.party && time(o.party.startAt) }}</view>
      <view class="line price">¥{{ yuan(o.amount) }}</view>
    </view>
    <view v-if="loaded && !list.length" class="empty">还没有订单</view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Order } from '@/api/types';
import { ORDER_STATUS, time, yuan } from '@/utils/format';

const list = ref<Order[]>([]);
const loaded = ref(false);
onShow(async () => {
  list.value = await api.myOrders();
  loaded.value = true;
});
const go = (no: string) => uni.navigateTo({ url: `/pages/order/detail?no=${no}` });
</script>

<style lang="scss" scoped>
.title { font-size: 30rpx; font-weight: 700; }
.st { color: $accent; font-size: 24rpx; }
.line { margin-top: 10rpx; }
</style>
