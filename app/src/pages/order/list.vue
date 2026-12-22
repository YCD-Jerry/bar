<template>
  <view class="page">
    <TopBar :title="t('我的订单')" back />
    <view v-for="o in list" :key="o.id" class="ticket" :class="{ dead: isDead(o.status) }" hover-class="pressed" @click="go(o.orderNo)">
      <!-- 票根：左边是局，右边撕下来的是价钱和状态 -->
      <view class="main" :style="{ background: isDead(o.status) ? '#dfe1e7' : partyTone(o.partyId) }">
        <text class="disp-dyn title">{{ o.party?.title }}</text>
        <text class="line strong">{{ o.party && when(o.party.startAt) }}</text>
        <text class="line">{{ o.party?.bar?.name }}</text>
      </view>
      <view class="stub" :class="{ hot: o.status === 'pending' }">
        <text class="disp amt">¥{{ yuan(o.amount) }}</text>
        <text class="st">{{ t(o.status === 'pending' ? '去支付' : ORDER_STATUS[o.status]) }}</text>
      </view>
    </view>

    <view v-if="loaded && !list.length" class="none">
      <Mate :index="1" :size="260" />
      <text class="disp none-h">{{ t('还没坐上哪一桌') }}</text>
      <text class="none-p">{{ t('今晚有局在等人，去看看。') }}</text>
      <button class="btn none-b" @click="toHome">{{ t('看看今晚的局') }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Order, OrderStatus } from '@/api/types';
import Mate from '@/components/Mate.vue';
import TopBar from '@/components/TopBar.vue';
import { ORDER_STATUS, partyTone, when, yuan } from '@/utils/format';

const list = ref<Order[]>([]);
const loaded = ref(false);
onShow(async () => {
  list.value = await api.myOrders();
  loaded.value = true;
});
const isDead = (s: OrderStatus) => ['cancelled', 'refunded'].includes(s);
const go = (no: string) => uni.navigateTo({ url: `/pages/order/detail?no=${no}` });
const toHome = () => uni.switchTab({ url: '/pages/index/index' });
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; padding-bottom: calc(40rpx + env(safe-area-inset-bottom)); box-sizing: border-box; background: $paper; color: $ink; }
.ticket { display: flex; margin: 20rpx 24rpx 0; transition: transform .15s; }
.pressed { transform: scale(.975); }
.main { flex: 1; min-width: 0; padding: 34rpx 34rpx 32rpx; border-radius: 44rpx 30rpx 30rpx 44rpx; display: flex; flex-direction: column; }
.title { font-size: 44rpx; line-height: 1.15; margin-bottom: 18rpx; }
.line { font-size: 27rpx; font-weight: 600; line-height: 1.5; opacity: .75; }
.strong { font-size: 30rpx; font-weight: 800; opacity: 1; }
.stub { position: relative; flex: none; width: 200rpx; border-radius: 30rpx 44rpx 44rpx 30rpx; background: $white; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.hot { background: $ink; color: $white; }
.amt { font-size: 50rpx; line-height: 1.1; }
.st { margin-top: 6rpx; font-size: 27rpx; font-weight: 800; }
.dead { .title, .line, .stub { opacity: .55; } }
.none { display: flex; flex-direction: column; align-items: center; padding: 160rpx 40rpx 0; }
.none-h { margin-top: 24rpx; font-size: 56rpx; }
.none-p { margin: 8rpx 0 40rpx; font-weight: 600; opacity: .65; }
.none-b { padding: 0 60rpx; }
</style>
