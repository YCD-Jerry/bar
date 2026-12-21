<template>
  <view v-if="o">
    <view class="card">
      <view class="st">{{ ORDER_STATUS[o.status] }}</view>
      <view class="muted" v-if="o.status === 'pending'">请在 {{ time(o.payExpireAt) }} 前完成支付，超时座位自动释放</view>
      <view class="muted" v-if="o.refundReason">{{ o.refundReason }}</view>
    </view>
    <view class="card" @click="goParty">
      <view class="title">{{ o.party?.title }} ›</view>
      <view class="muted line">{{ o.party?.bar?.name }} · {{ o.party?.bar?.address }}</view>
      <view class="muted line">{{ o.party && time(o.party.startAt) }} 开场</view>
    </view>
    <view class="card">
      <view class="row"><text class="muted">订单号</text><text>{{ o.orderNo }}</text></view>
      <view class="row line"><text class="muted">实付</text><text class="price">¥{{ yuan(o.amount) }}</text></view>
    </view>

    <view class="actions">
      <button v-if="o.status === 'pending'" class="btn" @click="pay">去支付</button>
      <button v-if="o.status === 'pending' || o.status === 'paid'" class="btn-ghost" @click="cancel">取消报名</button>
      <button v-if="o.status === 'paid' || o.status === 'completed'" class="btn-ghost" @click="afterSale">申请售后</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Order } from '@/api/types';
import { ORDER_STATUS, time, yuan } from '@/utils/format';
import { payOrder } from '@/utils/pay';

const o = ref<Order>();
let no = '';
const load = async () => (o.value = await api.order(no));
onLoad((q) => {
  no = String(q?.no);
  load();
});

const goParty = () => uni.navigateTo({ url: `/pages/party/detail?id=${o.value!.partyId}` });

async function pay() {
  await payOrder(no).catch(() => uni.showToast({ title: '支付未完成', icon: 'none' }));
  load();
}
function cancel() {
  uni.showModal({
    title: '取消报名',
    content: '截止前取消将全额原路退款',
    success: async (r) => {
      if (!r.confirm) return;
      await api.cancelOrder(no);
      load();
    },
  });
}
function afterSale() {
  // TODO: 做成独立售后页（选择类型 + 上传凭证图片）
  uni.showModal({
    title: '申请售后',
    editable: true,
    placeholderText: '请描述问题，如到场无座、酒水不符',
    success: async (r: { confirm: boolean; content?: string }) => {
      if (!r.confirm || !r.content) return;
      await api.afterSale({ orderNo: no, category: 'other', content: r.content });
      uni.showToast({ title: '已提交，客服将尽快处理', icon: 'none' });
    },
  } as any);
}
</script>

<style lang="scss" scoped>
.st { font-size: 40rpx; font-weight: 800; margin-bottom: 10rpx; }
.title { font-size: 32rpx; font-weight: 700; }
.line { margin-top: 12rpx; }
.actions { padding: 0 24rpx; button { margin-bottom: 20rpx; } }
</style>
