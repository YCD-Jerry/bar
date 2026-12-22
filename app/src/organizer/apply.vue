<template>
  <view>
    <view class="card">
      <view class="title">成为组局人</view>
      <view class="muted">面向酒吧在职营销。发布卡座拼局，平台帮你招人，按 ¥{{ yuan(10000) }}/人 结算，告别亏本。</view>
    </view>
    <view class="card">
      <view class="label">所在酒吧</view>
      <picker :range="bars" range-key="name" @change="(e: any) => (barIdx = Number(e.detail.value))">
        <view class="input">{{ bars[barIdx]?.name || '请选择（没有你的酒吧？联系平台入驻）' }}</view>
      </picker>
      <view class="label">真实姓名</view>
      <input class="input" v-model="realName" placeholder="用于结算打款" />
      <view class="label">微信号</view>
      <input class="input" v-model="wechatId" placeholder="方便平台联系" />
    </view>
    <button class="btn submit" :disabled="barIdx < 0 || !realName" @click="submit">提交申请</button>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Bar } from '@/api/types';
import { userStore } from '@/store/user';
import { yuan } from '@/utils/format';

const bars = ref<Bar[]>([]);
const barIdx = ref(-1);
const realName = ref('');
const wechatId = ref('');

onLoad(async () => (bars.value = await api.bars()));

async function submit() {
  const org: any = await api.applyOrganizer({ barId: bars.value[barIdx.value].id, realName: realName.value, wechatId: wechatId.value });
  // 角色变了，换新 token
  const { token } = await api.refreshToken();
  await userStore.setToken(token);
  if (org.status === 'approved') uni.redirectTo({ url: '/organizer/home' });
  else uni.showModal({ title: '已提交', content: '平台审核通过后即可发局', showCancel: false, success: () => uni.navigateBack() });
}
</script>

<style lang="scss" scoped>
.title { font-size: 36rpx; font-weight: 800; margin-bottom: 12rpx; }
.label { margin: 24rpx 0 12rpx; }
.input { background: $paper; border-radius: 20rpx; height: 88rpx; line-height: 88rpx; padding: 0 24rpx; color: $text; }
.submit { margin: 0 24rpx; }
</style>
