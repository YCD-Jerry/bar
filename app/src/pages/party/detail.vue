<template>
  <view v-if="p" class="page" :style="{ background: tone }">
    <TopBar back />
    <view class="head">
      <text class="disp-dyn title">{{ p.title }}</text>
      <text v-if="p.description" class="desc">{{ p.description }}</text>
    </view>
    <PartyTable large :joined="p.joinedCount" :offline="p.offlineCount" :max="p.maxPeople" :min="p.minPeople" :seed="p.id" :open="p.status === 'open'" :label="['open', 'full'].includes(p.status) ? '' : t(PARTY_STATUS[p.status])" />

    <view class="sheet">
      <view class="info">
        <view class="ico" style="background: #ffd400"><image src="/static/art/i-clock.svg" mode="aspectFit" /></view>
        <view class="col"><text class="strong">{{ t('{t} 开场', { t: when(p.startAt) }) }}</text><text class="soft">{{ t('{t} 截止报名', { t: when(p.deadlineAt) }) }}</text></view>
      </view>
      <view class="info" @click="goBar">
        <view class="ico" style="background: #ff8fbf"><image src="/static/art/i-pin.svg" mode="aspectFit" /></view>
        <view class="col"><text class="strong">{{ p.bar?.name }}</text><text class="soft">{{ p.bar && where(p.bar) }}</text></view>
        <image class="go" src="/static/art/i-go.svg" mode="aspectFit" />
      </view>
      <view class="info">
        <view class="ico" style="background: #c6f432"><image src="/static/art/i-sofa.svg" mode="aspectFit" /></view>
        <view class="col"><text class="strong">{{ t('{type}，最多坐 {n} 人', { type: t(p.tableType), n: p.maxPeople }) }}</text><text class="soft">{{ t(p.offlineCount ? '满 {n} 人成局，另有 {m} 位是组局人自己约的' : '满 {n} 人成局', { n: p.minPeople, m: p.offlineCount ?? 0 }) }}</text></view>
      </view>

      <view v-if="p.meetPoint" class="info">
        <view class="ico" style="background: #5fdccb"><image src="/static/art/hand.svg" mode="aspectFit" /></view>
        <view class="col"><text class="strong">{{ p.meetPoint }}</text><text class="soft">{{ t('在这儿碰头，付款后能看到组局人的联系方式') }}</text></view>
      </view>
      <view v-if="p.status === 'open' && slots.length" class="arrive">
        <text class="disp arrive-h">{{ t('你几点到') }}</text>
        <view class="slots"><text v-for="s in slots" :key="s" class="slot" :class="{ on: slot === s }" @click="slot = s">{{ dateTime(s) }}</text></view>
      </view>

      <view class="safe">
        <image class="safe-art" src="/static/art/umbrella.svg" mode="aspectFit" />
        <text class="disp safe-h">{{ t('没凑齐，钱原路退') }}</text>
        <text class="safe-p">{{ t('成局前不想去了，随时取消，全额退。') }}</text>
        <text class="safe-p">{{ t('到了没座位，或者跟说的不一样，直接找我们售后。') }}</text>
      </view>
    </view>

    <view class="footer">
      <view class="pay"><text class="disp yen">¥</text><text class="disp amt">{{ yuan(p.userPrice) }}</text><text class="per">{{ t('一位') }}</text><text v-if="p.quote" class="split">{{ t('报价 ¥{q}，服务费 ¥{f}', { q: yuan(p.quote), f: yuan(p.serviceFee) }) }}</text></view>
      <button class="btn join" :disabled="p.status !== 'open' || busy" @click="join">{{ t(p.status === 'open' ? '立即报名' : PARTY_STATUS[p.status]) }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { say } from '@/utils/screen';
import { computed, ref } from 'vue';
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import PartyTable from '@/components/PartyTable.vue';
import TopBar from '@/components/TopBar.vue';
import { dateTime, PARTY_STATUS, partyTone, when, where, yuan } from '@/utils/format';
import { payOrder } from '@/utils/pay';
import { shareCard } from '@/utils/share';
import { requireLogin } from '@/store/user';
import { track } from '@/utils/track';

const p = ref<Party>();
const busy = ref(false);
const tone = computed(() => partyTone(p.value?.id ?? 0));
let id = 0;

const slots = computed(() => p.value?.slots ?? []);
const slot = ref(''); // 去登录再回来，这一页还在，选过的时间不会丢
const load = async () => {
  p.value = await api.party(id);
  if (!slots.value.includes(slot.value)) slot.value = slots.value.length === 1 ? slots.value[0] : '';
};
onLoad((q) => {
  id = Number(q?.id);
  load();
});

onShareAppMessage(() => shareCard(p.value!));
const goBar = () => uni.navigateTo({ url: `/pages/bar/detail?id=${p.value!.barId}` });

async function join() {
  if (slots.value.length && !slot.value) return say(t('先选几点到'), { note: t('组局人按这个时间接你'), art: 'mate-lemon' });
  if (!requireLogin()) return;
  busy.value = true;
  track('join_click', { partyId: id });
  try {
    const order = await api.createOrder(id, slot.value || undefined);
    try {
      await payOrder(order.orderNo);
      say(t('你坐上这桌了'), { note: t('{t} 见', { t: slot.value ? dateTime(slot.value) : when(p.value!.startAt) }) });
    } catch {
      say(t('还没付成'), { note: t('座位给你留 15 分钟'), art: 'mate-peanut' });
    }
    uni.navigateTo({ url: `/pages/order/detail?no=${order.orderNo}` });
  } finally {
    busy.value = false;
    load();
  }
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; color: $ink; display: flex; flex-direction: column; }
.head { padding: 12rpx 40rpx 40rpx; display: flex; flex-direction: column; }
.title { font-size: 92rpx; line-height: 1.08; letter-spacing: -2rpx; }
.desc { margin-top: 14rpx; font-size: 30rpx; font-weight: 600; line-height: 1.5; opacity: .8; }
.sheet { flex: 1; margin-top: 48rpx; padding: 26rpx 24rpx calc(210rpx + env(safe-area-inset-bottom)); border-radius: 52rpx 52rpx 0 0; background: $paper; }
.info { display: flex; align-items: center; padding: 18rpx 14rpx; }
.ico { flex: none; width: 92rpx; height: 92rpx; border-radius: 30rpx; display: flex; align-items: center; justify-content: center; margin-right: 26rpx; image { width: 46rpx; height: 46rpx; } }
.col { flex: 1; display: flex; flex-direction: column; }
.strong { font-size: 34rpx; font-weight: 800; }
.soft { font-size: 26rpx; font-weight: 500; opacity: .6; margin-top: 2rpx; }
.go { width: 32rpx; height: 32rpx; }
.arrive { padding: 18rpx 14rpx 0; }
.arrive-h { display: block; margin-bottom: 12rpx; font-size: 40rpx; }
.slots { display: flex; flex-wrap: wrap; margin: 0 -8rpx; }
.slot { margin: 8rpx; padding: 0 30rpx; height: 84rpx; line-height: 84rpx; border-radius: 999rpx; background: $white; font-size: 30rpx; font-weight: 700; &.on { background: $ink; color: $white; } }
.safe { position: relative; overflow: hidden; margin-top: 26rpx; padding: 40rpx 270rpx 40rpx 36rpx; border-radius: 52rpx; background: $blue; color: $white; display: flex; flex-direction: column; }
.safe-art { position: absolute; right: 4rpx; bottom: -20rpx; width: 270rpx; height: 270rpx; }
.safe-h { font-size: 46rpx; line-height: 1.15; }
.safe-p { margin-top: 14rpx; font-size: 26rpx; font-weight: 600; line-height: 1.5; }
.footer { position: fixed; z-index: 5; left: var(--window-left, 0); right: var(--window-right, 0); bottom: 0; display: flex; align-items: center; justify-content: space-between; padding: 22rpx 28rpx calc(22rpx + env(safe-area-inset-bottom)) 40rpx; background: $white; border-radius: 44rpx 44rpx 0 0; }
.pay { line-height: 1; }
.yen { font-size: 38rpx; }
.amt { font-size: 84rpx; letter-spacing: -2rpx; }
.per { font-size: 26rpx; font-weight: 700; opacity: .6; margin-left: 8rpx; }
.split { display: block; margin-top: 12rpx; font-size: 24rpx; font-weight: 600; opacity: .6; }
.join { margin: 0; height: 108rpx; line-height: 108rpx; padding: 0 76rpx; font-size: 42rpx; }
</style>
