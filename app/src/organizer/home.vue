<template>
  <view>
    <view class="card earn">
      <view class="muted">待结算（活动结束后可提现）</view>
      <view class="big price">¥{{ yuan(earn.pending) }}</view>
      <view class="row muted"><text>可提现 ¥{{ yuan(earn.available) }}</text><text>已提现 ¥{{ yuan(earn.withdrawn) }}</text></view>
    </view>
    <button class="btn create" @click="create">＋ 发布新局</button>
    <view class="sec">我发布的局</view>
    <view v-for="p in list" :key="p.id">
      <PartyCard :party="p" organizer />
    </view>
    <view v-if="loaded && !list.length" class="empty">还没有发布过局</view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import { yuan } from '@/utils/format';
import PartyCard from '@/components/PartyCard.vue';

const list = ref<Party[]>([]);
const earn = ref({ pending: 0, available: 0, withdrawn: 0 });
const loaded = ref(false);

onShow(async () => {
  [list.value, earn.value] = await Promise.all([api.myParties(), api.earnings()]);
  loaded.value = true;
});
const create = () => uni.navigateTo({ url: '/organizer/create' });
</script>

<style lang="scss" scoped>
.earn { background: $yellow; .muted { color: rgba(17, 17, 20, .6); } }
.big { font-size: 80rpx; margin: 12rpx 0; display: block; color: $ink; }
.create { margin: 0 24rpx; }
.sec { padding: 30rpx 32rpx 0; font-weight: 900; font-size: 34rpx; }
</style>
