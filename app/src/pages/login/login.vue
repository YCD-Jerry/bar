<template>
  <view class="page">
    <TopBar back />
    <view class="words">
      <text class="disp h">{{ t('先坐下') }}</text>
      <text class="disp h">{{ t('认识一下') }}</text>
    </view>
    <view class="crew">
      <image v-for="(m, i) in ['mint', 'orange', 'fizz', 'peanut']" :key="m" class="peek" :style="{ animationDelay: i * 90 + 'ms' }" :src="`/static/art/mate-${m}.svg`" mode="aspectFit" />
    </view>

    <view class="sheet">
      <!-- #ifdef MP-WEIXIN -->
      <button class="btn big" @click="wx">{{ t('微信一键登录') }}</button>
      <view class="or">{{ t('或者用手机号') }}</view>
      <!-- #endif -->
      <input class="input" v-model="phone" type="number" maxlength="11" :placeholder="t('手机号')" />
      <view class="code">
        <input class="input" v-model="code" type="number" maxlength="6" :placeholder="t('验证码')" />
        <view class="send" :class="{ off: cd > 0 }" @click="send">{{ cd > 0 ? t('{n} 秒后重发', { n: cd }) : t('发验证码') }}</view>
      </view>
      <button class="btn big" :disabled="phone.length !== 11 || code.length !== 6" @click="smsLogin">{{ t('登录') }}</button>
      <text v-if="demo" class="agree">{{ t('试玩版可以用测试账号：手机号 11 个 1，验证码 6 个 1。') }}</text>
      <text class="agree">{{ t('登录即同意《用户协议》和《隐私政策》，并确认你已年满 18 周岁。') }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { say } from '@/utils/screen';
import { onUnmounted, ref } from 'vue';
import { api } from '@/api';
import TopBar from '@/components/TopBar.vue';
import { userStore } from '@/store/user';
import { wechatLogin } from '@/utils/login';

const demo = !!import.meta.env.VITE_DEMO;
const phone = ref('');
const code = ref('');
const cd = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;
onUnmounted(() => clearInterval(timer));

const done = () => {
  say(t('坐下了'), { note: t('挑一桌，今晚就去') });
  setTimeout(() => uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/mine/mine' }) }), 400);
};

async function wx() {
  await wechatLogin();
  done();
}
async function send() {
  if (cd.value > 0) return;
  if (phone.value.length !== 11) return say(t('手机号还没填对'), { note: t('要 11 位'), art: 'mate-lemon' });
  const r = await api.sendSms(phone.value);
  if (r.devCode) code.value = r.devCode; // 开发环境自动填入
  cd.value = 60;
  timer = setInterval(() => --cd.value <= 0 && clearInterval(timer), 1000);
}
async function smsLogin() {
  const { token } = await api.smsLogin(phone.value, code.value);
  await userStore.setToken(token);
  done();
}
</script>

<style lang="scss" scoped>
@import '@/styles/form.scss';
.page { min-height: 100vh; display: flex; flex-direction: column; background: $yellow; color: $ink; }
.words { display: flex; flex-direction: column; padding: 16rpx 40rpx 0; }
.h { font-size: 124rpx; line-height: 1.06; letter-spacing: -4rpx; }
.crew { display: flex; justify-content: center; height: 176rpx; margin-top: 44rpx; overflow: hidden; }
.peek { flex: none; width: 212rpx; height: 212rpx; margin: 0 -10rpx; animation: up .5s cubic-bezier(.2, 1.6, .4, 1) backwards; }
.sheet { position: relative; flex: 1; padding: 44rpx 36rpx calc(48rpx + env(safe-area-inset-bottom)); border-radius: 52rpx 52rpx 0 0; background: $paper; }
.big { height: 112rpx; line-height: 112rpx; font-size: 42rpx; }
.or { margin: 34rpx 0; text-align: center; font-weight: 700; opacity: .55; }
.code { position: relative; margin: 20rpx 0 32rpx; }
.send { position: absolute; z-index: 1; right: 14rpx; top: 14rpx; height: 80rpx; line-height: 80rpx; padding: 0 30rpx; border-radius: 24rpx; background: $yellow; font-size: 28rpx; font-weight: 800; &.off { background: $line; } }
.agree { display: block; margin-top: 30rpx; font-size: 25rpx; font-weight: 500; line-height: 1.5; opacity: .6; }
@keyframes up { from { transform: translateY(200rpx); } }
</style>
