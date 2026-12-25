<template>
  <view class="page">
    <view class="top">
      <TopBar :title="t('每桌收入')" back />
      <view class="money">
        <text class="lab">{{ t('一共到手') }}</text>
        <text class="disp big">¥{{ yuan(total) }}</text>
        <text class="lab">{{ t('待结算 ¥{a}，可提现 ¥{b}', { a: yuan(e.pending), b: yuan(e.available) }) }}</text>
      </view>
    </view>
    <view class="list">
      <view v-for="x in e.parties" :key="x.partyId" class="row" hover-class="pressed" @click="open(x.partyId)">
        <view class="chip" :style="{ background: partyTone(x.partyId) }" />
        <view class="col">
          <text class="strong">{{ x.title }}</text>
          <text class="soft">{{ x.refunded ? t('{s}，退掉 ¥{n}', { s: t(PARTY_STATUS[x.status]), n: yuan(x.refunded) }) : t(PARTY_STATUS[x.status]) }}</text>
        </view>
        <text class="disp sum">¥{{ yuan(x.net) }}</text>
      </view>
      <text v-if="loaded && !e.parties.length" class="soft none">{{ t('有人付款后，会按桌排在这里。') }}</text>
      <text class="soft none">{{ t('提现还没开通。活动结束后，钱会先记在可提现里。') }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Earnings } from '@/api/types';
import TopBar from '@/components/TopBar.vue';
import { PARTY_STATUS, partyTone, yuan } from '@/utils/format';

const e = ref<Earnings>({ pending: 0, available: 0, withdrawn: 0, parties: [] });
const loaded = ref(false);
const total = computed(() => e.value.pending + e.value.available + e.value.withdrawn);
onShow(async () => {
  e.value = await api.earnings();
  loaded.value = true;
});
const open = (id: number) => uni.navigateTo({ url: `/organizer/detail?id=${id}` });
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; box-sizing: border-box; padding-bottom: calc(40rpx + env(safe-area-inset-bottom)); background: $paper; color: $ink; }
.top { padding-bottom: 52rpx; border-radius: 0 0 60rpx 60rpx; background: $lime; }
.money { display: flex; flex-direction: column; padding: 30rpx 40rpx 0; }
.lab { font-size: 30rpx; font-weight: 700; }
.big { font-size: 112rpx; line-height: 1.12; letter-spacing: -4rpx; }
.list { padding: 24rpx; }
.row { display: flex; align-items: center; margin-bottom: 16rpx; padding: 28rpx 32rpx; border-radius: 44rpx; background: $white; }
.pressed { transform: scale(.98); }
.chip { flex: none; width: 28rpx; height: 64rpx; border-radius: 14rpx; }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; margin: 0 20rpx 0 24rpx; }
.strong { font-size: 32rpx; font-weight: 800; }
.soft { font-size: 26rpx; font-weight: 500; opacity: .6; }
.sum { font-size: 46rpx; line-height: 1; white-space: nowrap; }
.none { display: block; padding: 16rpx 14rpx; line-height: 1.5; }
</style>
