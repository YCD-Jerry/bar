<template>
  <view>
    <view class="card head" @click="!user && toLogin()">
      <view class="avatar">{{ (user?.nickname || '酒')[0] }}</view>
      <view>
        <view class="name">{{ user?.nickname || '点击登录' }}</view>
        <view class="muted">{{ user?.phone || '登录后可报名组局' }}</view>
      </view>
    </view>

    <view class="card menu">
      <view class="item row" @click="to('/pages/order/list')"><text>我的订单</text><text class="muted">›</text></view>
      <view class="item row" @click="toOrganizer"><text>{{ isOrganizer ? '进入组局人工作台' : '我是酒吧营销，申请成为组局人' }}</text><text class="muted">›</text></view>
      <view class="item row" @click="contact"><text>联系客服 / 售后</text><text class="muted">›</text></view>
    </view>

    <button v-if="user" class="btn-ghost logout" @click="logout">退出登录</button>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { requireLogin, userStore } from '@/store/user';

const user = computed(() => userStore.user);
const isOrganizer = computed(() => user.value?.organizer?.status === 'approved');

onShow(() => userStore.load());
const toLogin = () => uni.navigateTo({ url: '/pages/login/login' });
const to = (url: string) => requireLogin() && uni.navigateTo({ url });
const toOrganizer = () => requireLogin() && uni.navigateTo({ url: isOrganizer.value ? '/organizer/home' : '/organizer/apply' });
const contact = () => uni.showModal({ title: '客服', content: 'TODO：接入客服（小程序 open-type="contact" / 企业微信客服）', showCancel: false });
const logout = () => userStore.logout();
</script>

<style lang="scss" scoped>
.head { display: flex; align-items: center; background: $pink; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; background: $ink; color: $white; font-weight: 900; display: flex; align-items: center; justify-content: center; font-size: 44rpx; margin-right: 28rpx; }
.name { font-size: 40rpx; font-weight: 900; margin-bottom: 6rpx; }
.head .muted { color: rgba(17, 17, 20, .65); }
.menu { padding: 0 28rpx; }
.item { padding: 34rpx 0; font-weight: 800; border-bottom: 1px solid $line; &:last-child { border-bottom: none; } }
.logout { margin: 40rpx 24rpx; }
</style>
