<template>
  <view class="wrap">
    <view class="logo">🍸</view>
    <view class="h1">登录组局</view>

    <!-- #ifdef MP-WEIXIN -->
    <button class="btn" @click="wx">微信一键登录</button>
    <view class="muted or">或使用手机号</view>
    <!-- #endif -->

    <input class="input" v-model="phone" type="number" maxlength="11" placeholder="手机号" />
    <view class="code-row">
      <input class="input code" v-model="code" type="number" maxlength="6" placeholder="验证码" />
      <button class="btn-ghost send" size="mini" :disabled="cd > 0" @click="send">{{ cd > 0 ? `${cd}s` : '获取验证码' }}</button>
    </view>
    <button class="btn" :disabled="phone.length !== 11 || code.length !== 6" @click="smsLogin">登录</button>
    <view class="muted agree">登录即表示同意《用户协议》《隐私政策》，并确认已年满 18 周岁</view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { api } from '@/api';
import { userStore } from '@/store/user';
import { wechatLogin } from '@/utils/login';

const phone = ref('');
const code = ref('');
const cd = ref(0);

const done = () => {
  uni.showToast({ title: '登录成功' });
  setTimeout(() => uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/mine/mine' }) }), 400);
};

async function wx() {
  await wechatLogin();
  done();
}
async function send() {
  if (phone.value.length !== 11) return uni.showToast({ title: '请输入手机号', icon: 'none' });
  const r = await api.sendSms(phone.value);
  if (r.devCode) code.value = r.devCode; // 开发环境自动填入
  cd.value = 60;
  const t = setInterval(() => --cd.value <= 0 && clearInterval(t), 1000);
}
async function smsLogin() {
  const { token } = await api.smsLogin(phone.value, code.value);
  await userStore.setToken(token);
  done();
}
</script>

<style lang="scss" scoped>
.wrap { padding: 80rpx 48rpx; }
.logo { font-size: 100rpx; text-align: center; }
.h1 { font-size: 56rpx; font-weight: 900; text-align: center; margin: 20rpx 0 60rpx; }
.or { text-align: center; margin: 40rpx 0 20rpx; }
.input { background: $card; border-radius: 999rpx; height: 100rpx; padding-left: 36rpx; padding: 0 28rpx; margin-bottom: 24rpx; color: $text; }
.code-row { display: flex; align-items: center; }
.code { flex: 1; margin-right: 20rpx; }
.send { margin-bottom: 24rpx; }
.agree { margin-top: 30rpx; text-align: center; }
</style>
