<template>
  <view class="page">
    <view class="top">
      <TopBar peek="mint" tall><view class="gear" @click="toSettings"><image class="gear-i" src="/static/art/i-gear.svg" mode="aspectFit" /></view></TopBar>
      <view v-if="user" class="me">
        <view class="col">
          <text class="disp-dyn name">{{ user.nickname }}</text>
          <text class="soft">{{ user.phone }}</text>
          <text class="as">{{ t('你是桌上的{m}', { m: t(mateAt(user.id).name) }) }}</text>
        </view>
        <image class="hero-mate" :src="mateSrc(user.id)" mode="aspectFit" />
      </view>
      <view v-else class="me">
        <view class="col">
          <text class="disp name">{{ t('你会是哪一味？') }}</text>
          <text class="soft">{{ t('登录领一个酒搭子，坐上桌就用它。') }}</text>
          <button class="btn login" @click="toLogin">{{ t('登录') }}</button>
        </view>
        <image :key="spin" class="hero-mate pop" :src="mateSrc(spin)" mode="aspectFit" />
      </view>
    </view>

    <view class="tiles">
      <view class="tile" style="background: #ffd400" hover-class="pressed" @click="to('/pages/order/list')">
        <text class="disp t">{{ t('我的订单') }}</text>
        <image class="t-art" src="/static/art/ticket.svg" mode="aspectFit" />
      </view>
      <view class="tile" style="background: #2f5bff; color: #fff" hover-class="pressed" @click="contact">
        <text class="disp t">{{ t('客服售后') }}</text>
        <image class="t-art" src="/static/art/chat.svg" mode="aspectFit" />
      </view>
      <view class="tile wide" style="background: #c6f432" hover-class="pressed" @click="toOrganizer">
        <text class="disp t">{{ t(isOrganizer ? '组局人工作台' : '在酒吧做营销？') }}</text>
        <text class="t-p">{{ t(isOrganizer ? '发局、看名单、查收益' : '来这里发局，不用再找局头') }}</text>
        <image class="t-art" src="/static/art/mate-shaker.svg" mode="aspectFit" />
      </view>
    </view>

  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onHide, onShow } from '@dcloudio/uni-app';
import TopBar from '@/components/TopBar.vue';
import { mateAt, mateSrc } from '@/utils/mates';
import { requireLogin, userStore } from '@/store/user';

const user = computed(() => userStore.user);
const isOrganizer = computed(() => user.value?.organizer?.status === 'approved');

// 没登录时角色轮着换，像在抽卡
const spin = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;
onShow(() => {
  userStore.load();
  clearInterval(timer);
  timer = setInterval(() => !user.value && spin.value++, 1400);
});
onHide(() => clearInterval(timer));
const toSettings = () => uni.navigateTo({ url: '/pages/settings/settings' });
const toLogin = () => uni.navigateTo({ url: '/pages/login/login' });
const to = (url: string) => requireLogin() && uni.navigateTo({ url });
const toOrganizer = () => requireLogin() && uni.navigateTo({ url: isOrganizer.value ? '/organizer/home' : '/organizer/apply' });
const contact = () => uni.showModal({ title: t('客服售后'), content: t('在线客服还在接入。订单有问题，先打开那笔订单，点“申请售后”。'), confirmText: t('知道了'), showCancel: false }); // TODO：接入客服（小程序 open-type="contact" / 企业微信客服）
</script>

<style lang="scss" scoped>
.page { min-height: calc(100vh - var(--window-bottom, 0px)); background: $paper; color: $ink; }
.top { background: $pink; border-radius: 0 0 60rpx 60rpx; overflow: hidden; }
/* 看得见的圆比手指小，点击区往外扩 */
.gear { position: relative; width: 76rpx; height: 76rpx; min-width: 40px; min-height: 40px; border-radius: 50%; background: $white; display: flex; align-items: center; justify-content: center; &::after { content: ''; position: absolute; inset: -12rpx; } &:active { transform: scale(.9); } }
.gear-i { width: 46rpx; height: 46rpx; }
.me { display: flex; align-items: center; justify-content: space-between; min-height: 400rpx; padding: 0 10rpx 40rpx 40rpx; }
.col { flex: 1; display: flex; flex-direction: column; align-items: flex-start; }
.name { font-size: 80rpx; line-height: 1.1; letter-spacing: -2rpx; }
.soft { margin-top: 14rpx; font-size: 28rpx; font-weight: 600; line-height: 1.45; }
.as { margin-top: 24rpx; padding: 10rpx 26rpx; border-radius: 999rpx; background: $white; font-size: 26rpx; font-weight: 700; }
.login { margin: 28rpx 0 0; padding: 0 64rpx; }
.hero-mate { flex: none; width: 330rpx; height: 330rpx; }
.pop { animation: pop .38s cubic-bezier(.2, 1.7, .4, 1); }
.tiles { display: flex; flex-wrap: wrap; justify-content: space-between; padding: 24rpx; }
.tile { position: relative; overflow: hidden; box-sizing: border-box; width: calc(50% - 11rpx); height: 340rpx; margin-bottom: 22rpx; padding: 32rpx; border-radius: 52rpx; transition: transform .15s; }
.pressed { transform: scale(.96); }
.wide { width: 100%; height: 260rpx; }
.t { display: block; font-size: 48rpx; line-height: 1.1; }
.wide .t { font-size: 60rpx; }
.wide .t-p { max-width: 440rpx; line-height: 1.35; }
.t-p { display: block; margin-top: 12rpx; font-size: 28rpx; font-weight: 600; }
.t-art { position: absolute; right: 10rpx; bottom: -6rpx; width: 236rpx; height: 210rpx; }
.wide .t-art { width: 230rpx; height: 230rpx; right: 14rpx; bottom: -24rpx; }
@keyframes pop { from { transform: scale(.4) rotate(-20deg); } }
</style>
