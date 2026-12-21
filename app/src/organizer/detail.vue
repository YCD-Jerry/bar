<template>
  <view v-if="p">
    <PartyCard :party="p" organizer />
    <view class="card">
      <view class="row"><text>回本进度</text><text class="price">{{ p.breakEven != null ? Math.round(p.breakEven * 100) + '%' : '未填成本' }}</text></view>
      <view class="muted line">已收 ¥{{ yuan(p.earned) }} / 成本 ¥{{ yuan(p.tableCost) }} · 已付款 {{ p.paidCount }} 人</view>
    </view>
    <view class="card">
      <view>报名名单</view>
      <view v-for="m in p.members" :key="m.orderNo" class="row line">
        <text>{{ m.nickname }} <text class="muted">{{ m.phone }}</text></text>
        <text class="muted">{{ ORDER_STATUS[m.status!] }}</text>
      </view>
      <view v-if="!p.members?.length" class="muted line">暂无报名</view>
    </view>
    <view class="actions" v-if="p.status === 'open' || p.status === 'full'">
      <button class="btn" :disabled="p.paidCount < p.minPeople" @click="confirm">确认成局（提前锁定）</button>
      <button class="btn-ghost" @click="cancel">取消该局（全员退款）</button>
    </view>
    <!-- TODO: 分享卡片（小程序 onShareAppMessage / 生成海报）方便营销转发到微信群 -->
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import { ORDER_STATUS, yuan } from '@/utils/format';
import PartyCard from '@/components/PartyCard.vue';

const p = ref<Party>();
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
    title: '确认取消？',
    content: '已付款用户将全额原路退款',
    success: async (r) => {
      if (!r.confirm) return;
      await api.cancelParty(id);
      load();
    },
  });
}
</script>

<style lang="scss" scoped>
.line { margin-top: 14rpx; }
.actions { padding: 0 24rpx; button { margin-bottom: 20rpx; } }
</style>
