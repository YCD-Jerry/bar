<template>
  <view v-if="p" class="page" :style="{ background: tone }">
    <TopBar back />
    <view class="head">
      <text class="disp-dyn title">{{ p.title }}</text>
      <text class="when">{{ when(p.startAt) }} 开场，{{ PARTY_STATUS[p.status] }}</text>
    </view>
    <PartyTable large :joined="p.joinedCount" :max="p.maxPeople" :min="p.minPeople" :seed="p.id" :open="p.status === 'open'" :invite="false" :label="recruiting ? '' : PARTY_STATUS[p.status]" />

    <view class="sheet">
      <view v-if="p.status !== 'cancelled'" class="even">
        <view class="fill" :style="{ width: Math.min(p.breakEven ?? 0, 1) * 100 + '%' }" />
        <view class="even-in">
          <text class="disp even-h">{{ evenText }}</text>
          <text class="even-p">{{ p.paidCount }} 人付了款，到手 ¥{{ yuan(p.earned) }}{{ p.tableCost ? `，成本 ¥${yuan(p.tableCost)}` : '' }}</text>
        </view>
      </view>

      <text class="disp sec">{{ p.members?.length ? `桌上有 ${p.members.length} 位` : p.status === 'cancelled' ? '这桌散了' : '还没人坐下' }}</text>
      <view v-for="(m, i) in p.members" :key="m.orderNo" class="who">
        <Mate :index="p.id + i * 5" :size="92" ring />
        <view class="col"><text class="strong">{{ m.nickname }}</text><text class="soft">{{ m.phone || '没留手机号' }}</text></view>
        <text class="pill" :class="{ wait: m.status === 'pending' }">{{ m.status === 'pending' ? '还没付款' : ORDER_STATUS[m.status!] }}</text>
      </view>
      <text v-if="!p.members?.length" class="soft">{{ p.status === 'cancelled' ? '付过款的人都会收到全额退款。' : '有人报名会出现在这里。' }}</text>

      <view v-if="recruiting" class="acts">
        <button class="btn act" :disabled="p.paidCount < p.minPeople" @click="confirm">{{ p.paidCount < p.minPeople ? `再来 ${p.minPeople - p.paidCount} 人付款就能成局` : '就这些人，成局' }}</button>
        <view class="quit" @click="cancel">取消这桌，给大家退款</view>
      </view>
    </view>
    <!-- TODO: 分享卡片（小程序 onShareAppMessage / 生成海报）方便营销转发到微信群 -->
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import Mate from '@/components/Mate.vue';
import PartyTable from '@/components/PartyTable.vue';
import TopBar from '@/components/TopBar.vue';
import { ORDER_STATUS, PARTY_STATUS, partyTone, when, yuan } from '@/utils/format';

const p = ref<Party>();
const recruiting = computed(() => ['open', 'full'].includes(p.value!.status));
const tone = computed(() => (['cancelled', 'finished'].includes(p.value!.status) ? '#d9dbe2' : partyTone(p.value!.id)));
const evenText = computed(() => {
  const x = p.value!;
  if (x.breakEven == null) return '没填成本';
  const left = Math.ceil((x.tableCost! - x.earned!) / (x.organizerPrice || 10000));
  return left > 0 ? `再来 ${left} 位回本` : '已经回本了';
});
let id = 0;
const load = async () => (p.value = await api.organizerParty(id));
onLoad((q) => {
  id = Number(q?.id);
  load();
});

async function confirm() {
  await api.confirmParty(id);
  load();
}
function cancel() {
  uni.showModal({
    title: '取消这桌？',
    content: '已付款的人会全额原路退款，取消后不能恢复。',
    success: async (r) => {
      if (!r.confirm) return;
      await api.cancelParty(id);
      load();
    },
  });
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; display: flex; flex-direction: column; color: $ink; }
.head { display: flex; flex-direction: column; padding: 12rpx 40rpx 36rpx; }
.title { font-size: 76rpx; line-height: 1.1; letter-spacing: -2rpx; }
.when { margin-top: 12rpx; font-size: 30rpx; font-weight: 700; }
.sheet { flex: 1; margin-top: 48rpx; padding: 28rpx 24rpx calc(60rpx + env(safe-area-inset-bottom)); border-radius: 52rpx 52rpx 0 0; background: $paper; }
.even { position: relative; overflow: hidden; border-radius: 44rpx; background: $white; }
.fill { position: absolute; left: 0; top: 0; bottom: 0; background: $lime; transition: width .5s; }
.even-in { position: relative; display: flex; flex-direction: column; padding: 32rpx 36rpx; }
.even-h { font-size: 52rpx; line-height: 1.15; }
.even-p { margin-top: 8rpx; font-size: 28rpx; font-weight: 600; }
.sec { display: block; padding: 44rpx 14rpx 16rpx; font-size: 46rpx; }
.who { display: flex; align-items: center; padding: 14rpx; }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; margin-left: 24rpx; }
.strong { font-size: 32rpx; font-weight: 800; }
.soft { font-size: 26rpx; font-weight: 500; opacity: .6; }
.sheet > .soft { padding: 0 14rpx; }
.pill { padding: 10rpx 26rpx; border-radius: 999rpx; background: $white; font-size: 26rpx; font-weight: 700; &.wait { background: $yellow; } }
.acts { margin-top: 44rpx; }
.act { height: 112rpx; line-height: 112rpx; font-size: 40rpx; }
.quit { padding: 34rpx; text-align: center; font-size: 30rpx; font-weight: 700; opacity: .6; }
</style>
