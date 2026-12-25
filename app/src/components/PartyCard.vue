<template>
  <view class="party" :style="{ background: tone }" hover-class="pressed" @click="go">
    <view class="row head">
      <text class="disp-dyn title">{{ party.title }}</text>
      <view class="cost"><text class="disp yen">¥</text><text class="disp amt">{{ yuan(party.userPrice) }}</text></view>
    </view>
    <view class="where">{{ party.bar && t('{name}，{district}', { name: party.bar.name, district: t(party.bar.district) }) }}</view>
    <PartyTable class="table" :joined="party.joinedCount" :offline="party.offlineCount" :max="party.maxPeople" :min="party.minPeople" :seed="party.id" :open="party.status === 'open'" :invite="!organizer" :label="['open', 'full'].includes(party.status) ? '' : t(PARTY_STATUS[party.status])" />
    <view class="row foot">
      <text class="when">{{ when(party.startAt) }}</text>
      <text class="status">{{ t(PARTY_STATUS[party.status]) }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { computed } from 'vue';
import type { Party } from '@/api/types';
import PartyTable from './PartyTable.vue';
import { PARTY_STATUS, partyTone, when, yuan } from '@/utils/format';

const props = defineProps<{ party: Party; organizer?: boolean }>();
const tone = computed(() => (['cancelled', 'finished'].includes(props.party.status) ? '#d9dbe2' : partyTone(props.party.id)));
const go = () =>
  uni.navigateTo({ url: props.organizer ? `/organizer/detail?id=${props.party.id}` : `/pages/party/detail?id=${props.party.id}` });
</script>

<style lang="scss" scoped>
.party { margin: 0 24rpx 24rpx; padding: 34rpx 34rpx 30rpx; border-radius: 52rpx; color: $ink; transition: transform .15s; }
.pressed { transform: scale(.975); }
.head { align-items: flex-start; }
.title { flex: 1; font-size: 50rpx; line-height: 1.15; }
.cost { margin-left: 20rpx; white-space: nowrap; line-height: 1; }
.yen { font-size: 32rpx; }
.amt { font-size: 60rpx; }
.where { font-size: 26rpx; font-weight: 600; margin: 8rpx 0 26rpx; opacity: .75; }
.foot { margin-top: 24rpx; }
.when { font-size: 30rpx; font-weight: 800; }
.status { font-size: 26rpx; font-weight: 700; opacity: .75; }
</style>
