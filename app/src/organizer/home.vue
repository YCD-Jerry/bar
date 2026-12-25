<template>
  <view class="page">
    <view class="top">
      <TopBar :title="t('组局人工作台')" back />
      <view class="money">
        <text class="lab">{{ t('待结算') }}</text>
        <text class="disp big">¥{{ yuan(earn.pending) }}</text>
        <text class="lab">{{ t('活动结束后就能提现') }}</text>
      </view>
      <image class="art" src="/static/art/mate-shaker.svg" mode="aspectFit" />
    </view>
    <view class="facts" @click="more">
      <view class="fact"><text class="f-l">{{ t('可提现') }}</text><text class="disp f-v">¥{{ yuan(earn.available) }}</text></view>
      <view class="fact"><text class="f-l">{{ t('已提现') }}</text><text class="disp f-v">¥{{ yuan(earn.withdrawn) }}</text></view>
    </view>
    <view v-if="earn.parties.length" class="more" @click="more"><text>{{ t('每一桌到手多少') }}</text><image class="more-i" src="/static/art/i-go.svg" mode="aspectFit" /></view>
    <button class="btn create" @click="create">{{ t('发新局') }}</button>

    <template v-if="list.length">
      <text class="disp sec">{{ t('我发的局') }}</text>
      <PartyCard v-for="p in list" :key="p.id" :party="p" organizer />
    </template>
    <view v-else-if="loaded" class="none">
      <Mate :index="9" :size="240" />
      <text class="disp none-h">{{ t('还没开过局') }}</text>
      <text class="none-p">{{ t('发一桌试试，人没凑齐自动退款。') }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Earnings, Party } from '@/api/types';
import Mate from '@/components/Mate.vue';
import PartyCard from '@/components/PartyCard.vue';
import TopBar from '@/components/TopBar.vue';
import { yuan } from '@/utils/format';

const list = ref<Party[]>([]);
const earn = ref<Earnings>({ pending: 0, available: 0, withdrawn: 0, parties: [] });
const loaded = ref(false);

onShow(async () => {
  [list.value, earn.value] = await Promise.all([api.myParties(), api.earnings()]);
  loaded.value = true;
});
const more = () => uni.navigateTo({ url: '/organizer/earnings' });
const create = () => uni.navigateTo({ url: '/organizer/create' });
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; padding-bottom: calc(40rpx + env(safe-area-inset-bottom)); box-sizing: border-box; background: $paper; color: $ink; }
.top { position: relative; overflow: hidden; padding-bottom: 104rpx; border-radius: 0 0 60rpx 60rpx; background: $lime; }
.money { position: relative; z-index: 1; display: flex; flex-direction: column; padding: 30rpx 40rpx 0; }
.lab { font-size: 30rpx; font-weight: 700; }
.big { font-size: 128rpx; line-height: 1.12; letter-spacing: -4rpx; }
.art { position: absolute; right: -24rpx; bottom: 20rpx; width: 270rpx; height: 270rpx; }
.facts { position: relative; z-index: 1; display: flex; justify-content: space-between; margin-top: -60rpx; padding: 0 24rpx; }
.fact { box-sizing: border-box; width: calc(50% - 10rpx); padding: 26rpx 32rpx; border-radius: 44rpx; background: $white; display: flex; flex-direction: column; }
.f-l { font-size: 26rpx; font-weight: 700; opacity: .6; }
.f-v { font-size: 48rpx; line-height: 1.25; }
.more { display: flex; align-items: center; justify-content: space-between; margin: 20rpx 24rpx 0; padding: 30rpx 32rpx; border-radius: 44rpx; background: $white; font-size: 32rpx; font-weight: 800; }
.more-i { width: 32rpx; height: 32rpx; }
.create { margin: 24rpx 24rpx 0; height: 116rpx; line-height: 116rpx; font-size: 44rpx; }
.sec { display: block; padding: 48rpx 36rpx 26rpx; font-size: 48rpx; }
.none { display: flex; flex-direction: column; align-items: center; padding: 70rpx 0; }
.none-h { margin-top: 20rpx; font-size: 52rpx; }
.none-p { margin-top: 8rpx; font-weight: 600; opacity: .65; }
</style>
