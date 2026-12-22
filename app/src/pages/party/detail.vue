<template>
  <view v-if="p">
    <view class="card">
      <view class="title">{{ p.title }}</view>
      <view class="muted line" @click="goBar">📍 {{ p.bar?.name }} · {{ p.bar?.address }} ›</view>
      <view class="muted line">🕙 {{ time(p.startAt) }} 开场 · {{ time(p.deadlineAt) }} 截止报名</view>
      <view class="muted line">🛋 {{ p.tableType }} · {{ p.minPeople }} 人成局 · 最多 {{ p.maxPeople }} 人</view>
      <view class="desc" v-if="p.description">{{ p.description }}</view>
    </view>

    <view class="card">
      <view class="row"><text>已报名</text><text class="muted">{{ p.paidCount }} 人已付款 / 剩 {{ p.seatsLeft }} 座</text></view>
      <view class="members">
        <view v-for="(m, i) in p.members" :key="i" class="avatar">{{ (m.nickname || '酒')[0] }}</view>
      </view>
    </view>

    <view class="card guarantee">
      <view>🛡 平台保障</view>
      <view class="muted">· 截止前未成局，全额原路退款</view>
      <view class="muted">· 截止前可随时取消，全额退款</view>
      <view class="muted">· 到场无座/货不对板，可发起售后</view>
    </view>

    <view class="footer">
      <view><text class="price big">¥{{ yuan(p.userPrice) }}</text><text class="muted"> /人</text></view>
      <button class="btn join" :disabled="p.status !== 'open' || busy" @click="join">{{ p.status === 'open' ? '立即报名' : PARTY_STATUS[p.status] }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import { PARTY_STATUS, time, yuan } from '@/utils/format';
import { payOrder } from '@/utils/pay';
import { requireLogin } from '@/store/user';
import { track } from '@/utils/track';

const p = ref<Party>();
const busy = ref(false);
let id = 0;

const load = async () => (p.value = await api.party(id));
onLoad((q) => {
  id = Number(q?.id);
  load();
});

const goBar = () => uni.navigateTo({ url: `/pages/bar/detail?id=${p.value!.barId}` });

async function join() {
  if (!requireLogin()) return;
  busy.value = true;
  track('join_click', { partyId: id });
  try {
    const order = await api.createOrder(id);
    try {
      await payOrder(order.orderNo);
      uni.showToast({ title: '报名成功' });
    } catch {
      uni.showToast({ title: '未完成支付，座位保留 15 分钟', icon: 'none' });
    }
    uni.navigateTo({ url: `/pages/order/detail?no=${order.orderNo}` });
  } finally {
    busy.value = false;
    load();
  }
}
</script>

<style lang="scss" scoped>
.title { font-size: 44rpx; font-weight: 900; letter-spacing: -1rpx; }
.line { margin-top: 14rpx; }
.desc { margin-top: 20rpx; line-height: 1.6; }
.members { display: flex; flex-wrap: wrap; margin-top: 20rpx; }
.avatar { width: 72rpx; height: 72rpx; border-radius: 50%; background: $pink; color: $ink; font-weight: 900; display: flex; align-items: center; justify-content: center; margin: 0 16rpx 16rpx 0; }
.guarantee { background: $teal; color: $white; .muted { color: rgba(255, 255, 255, .85); } }
.guarantee view { margin-top: 8rpx; font-weight: 800; }
.footer { position: fixed; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: space-between; padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom)); background: $card; box-shadow: 0 -8rpx 30rpx rgba(17, 17, 20, .06); }
.big { font-size: 56rpx; font-weight: 900; }
.join { margin: 0; padding: 0 60rpx; }
</style>
