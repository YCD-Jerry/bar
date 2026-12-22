<template>
  <!-- 自定义导航栏：自动让出状态栏和小程序右上角胶囊 -->
  <view :style="{ paddingTop: top + 'px' }">
    <!-- 挂在灵动岛或刘海下面的酒搭子，没有开孔的手机不显示 -->
    <view v-if="peek && screen.cutout !== 'none'" class="hang" :class="screen.cutout"><image class="hang-i" :src="`/static/art/mate-${peek}.svg`" mode="aspectFit" /></view>
    <view class="isle" :class="[screen.cutout, { on: isle.on }]" :style="isleStyle">
      <view class="isle-in">
        <image v-if="isle.art" class="isle-art" :src="`/static/art/${isle.art}.svg`" mode="aspectFit" />
        <view class="isle-col"><text class="disp isle-t">{{ isle.text }}</text><text v-if="isle.note" class="isle-n">{{ isle.note }}</text></view>
      </view>
    </view>
    <view class="bar" :style="{ height: height + 'px', paddingRight: right + 'px' }">
      <view v-if="back" class="back" @click="goBack"><image class="back-i" src="/static/art/i-back.svg" mode="aspectFit" /></view>
      <text v-if="title" class="disp title">{{ title }}</text>
      <view class="slot"><slot /></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { isle, screen } from '@/utils/screen';

const props = withDefaults(defineProps<{ title?: string; back?: boolean; peek?: string; tall?: boolean }>(), { title: '', back: false, peek: '', tall: false });

// tall：没有标题但右边放了按钮时，留出整条导航栏的高度
let top = screen.top;
let height = props.back || props.title || props.tall ? 60 : 20; // 没有内容时只留一点呼吸
let right = 0;
// #ifdef MP-WEIXIN
const capsule = uni.getMenuButtonBoundingClientRect();
top = capsule.top - 6;
height = capsule.height + 12;
right = screen.w - capsule.left;
// #endif

// 收起时和真的岛一样大，撑开时往下长，文字永远在摄像头下面
const REST = { island: [126, 37], notch: [170, 32], none: [200, 60] } as const;
const isleStyle = computed(() => {
  const [w, h] = REST[screen.cutout];
  const wide = isle.on ? screen.isle : w;
  const tall = screen.cutout === 'none' ? h : isle.on ? h + 64 : h;
  return { width: `${wide}px`, height: `${tall}px`, marginLeft: `${-wide / 2}px`, top: `${{ island: 11, notch: 0, none: screen.top + 8 }[screen.cutout]}px` };
});

const goBack = () => (getCurrentPages().length > 1 ? uni.navigateBack() : uni.switchTab({ url: '/pages/index/index' }));
</script>

<style lang="scss" scoped>
.bar { display: flex; align-items: center; padding-left: 28rpx; box-sizing: border-box; }
.back { flex: none; width: 76rpx; height: 76rpx; min-width: 40px; min-height: 40px; border-radius: 50%; background: $white; display: flex; align-items: center; justify-content: center; margin-right: 20rpx; }
.back:active { transform: scale(.9); }
.back-i { width: 36rpx; height: 36rpx; }
.title { font-size: 42rpx; line-height: 1; }
.slot { margin-left: auto; padding-right: 28rpx; }

/* 岛：和机身开孔接在一起，所以用纯黑，尺寸用 px 不用 rpx */
.isle { position: fixed; z-index: 900; left: 50%; box-sizing: border-box; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; background: #000; color: $white; opacity: 0; pointer-events: none; transition: width .42s cubic-bezier(.2, 1.35, .4, 1), height .42s cubic-bezier(.2, 1.35, .4, 1), margin-left .42s cubic-bezier(.2, 1.35, .4, 1), transform .42s cubic-bezier(.2, 1.35, .4, 1), opacity .12s .34s; }
.isle.on { opacity: 1; transition-delay: 0s; }
.isle.island { border-radius: 34px; }
.isle.notch { border-radius: 0 0 34px 34px; }
.isle.none { border-radius: 30px; background: $ink; transform: translateY(-90px); &.on { transform: none; } }
.isle-in { flex: none; height: 60px; display: flex; align-items: center; padding: 0 18px 4px 14px; opacity: 0; transition: opacity .2s; }
.none .isle-in { padding-bottom: 0; }
.on .isle-in { opacity: 1; transition-delay: .12s; }
.isle-art { flex: none; width: 42px; height: 42px; margin-right: 10px; }
.isle-col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.isle-t { font-size: 18px; line-height: 1.2; }
.isle-n { margin-top: 2px; font-size: 13px; font-weight: 600; line-height: 1.3; opacity: .7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.hang { position: absolute; z-index: 4; left: 50%; width: 46px; height: 46px; margin-left: -23px; overflow: hidden; pointer-events: none; }
.hang.island { top: 48px; }
.hang.notch { top: 32px; }
.hang-i { width: 46px; height: 46px; margin-top: -9px; transform-origin: 50% 0; animation: hang 3.200s ease-in-out infinite; }
@keyframes hang { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
</style>
