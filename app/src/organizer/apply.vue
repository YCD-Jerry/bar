<template>
  <view class="page">
    <view class="top">
      <TopBar back />
      <text class="disp h">{{ t('你来开局') }}</text>
      <text class="disp h">{{ t('我们凑人') }}</text>
      <text class="p">{{ t('价格你来定，平台另加服务费。') }}</text>
      <image class="art" src="/static/art/mate-shaker.svg" mode="aspectFit" />
    </view>
    <view class="form">
      <view class="field">
        <text class="label">{{ t('你在哪家酒吧') }}</text>
        <picker :range="bars" range-key="name" @change="(e: any) => (barIdx = Number(e.detail.value))">
          <view class="input" :class="{ ph: barIdx < 0 }">{{ bars[barIdx]?.name || t('选一家') }}</view>
        </picker>
        <text class="hint">{{ t('没找到你的店，在「我的」里联系客服入驻。') }}</text>
      </view>
      <view class="field">
        <text class="label">{{ t('真实姓名') }}</text>
        <input class="input" v-model="realName" :placeholder="t('结算打款用')" />
      </view>
      <view class="field">
        <text class="label">{{ t('微信号') }}</text>
        <input class="input" v-model="wechatId" :placeholder="t('选填，方便我们联系你')" />
      </view>
      <button class="btn submit" :disabled="barIdx < 0 || !realName" @click="submit">{{ t('提交申请') }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Bar } from '@/api/types';
import TopBar from '@/components/TopBar.vue';
import { userStore } from '@/store/user';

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
  else uni.showModal({ title: t('已提交'), content: t('平台审核通过后即可发局。'), confirmText: t('知道了'), showCancel: false, success: () => uni.navigateBack() });
}
</script>

<style lang="scss" scoped>
@import '@/styles/form.scss';
.page { min-height: 100vh; background: $paper; color: $ink; }
.top { position: relative; overflow: hidden; display: flex; flex-direction: column; padding-bottom: 60rpx; border-radius: 0 0 60rpx 60rpx; background: $lime; }
.h { padding: 0 40rpx; font-size: 116rpx; line-height: 1.08; letter-spacing: -4rpx; }
.p { padding: 18rpx 40rpx 0; font-size: 32rpx; font-weight: 700; }
.art { position: absolute; right: -30rpx; bottom: -30rpx; width: 290rpx; height: 290rpx; }
.form { padding: 10rpx 32rpx calc(60rpx + env(safe-area-inset-bottom)); }
.submit { margin-top: 56rpx; height: 116rpx; line-height: 116rpx; font-size: 44rpx; }
</style>
