<template>
  <!-- 自定义导航栏：自动让出状态栏和小程序右上角胶囊 -->
  <view :style="{ paddingTop: top + 'px' }">
    <view class="bar" :style="{ height: height + 'px', paddingRight: right + 'px' }">
      <view v-if="back" class="back" @click="goBack"><image class="back-i" src="/static/art/i-back.svg" mode="aspectFit" /></view>
      <text v-if="title" class="disp title">{{ title }}</text>
      <view class="slot"><slot /></view>
    </view>
  </view>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ title?: string; back?: boolean }>(), { title: '', back: false });

let top = uni.getSystemInfoSync().statusBarHeight || 0;
let height = props.back || props.title ? 60 : 20; // 没有内容时只留一点呼吸
let right = 0;
// #ifdef MP-WEIXIN
const capsule = uni.getMenuButtonBoundingClientRect();
top = capsule.top - 6;
height = capsule.height + 12;
right = uni.getSystemInfoSync().windowWidth - capsule.left;
// #endif

const goBack = () => (getCurrentPages().length > 1 ? uni.navigateBack() : uni.switchTab({ url: '/pages/index/index' }));
</script>

<style lang="scss" scoped>
.bar { display: flex; align-items: center; padding-left: 28rpx; box-sizing: border-box; }
.back { width: 76rpx; height: 76rpx; border-radius: 50%; background: $white; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; }
.back:active { transform: scale(.9); }
.back-i { width: 36rpx; height: 36rpx; }
.title { font-size: 42rpx; line-height: 1; }
.slot { margin-left: auto; padding-right: 28rpx; }
</style>
