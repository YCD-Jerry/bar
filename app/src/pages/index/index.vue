<template>
  <view class="page">
    <view class="hero">
      <TopBar peek="olive" />
      <view class="words">
        <text class="disp h">{{ t('今晚这桌') }}</text>
        <text class="disp h">{{ t('就缺你') }}</text>
        <text class="sub">{{ t('价格写明白，人没凑齐全额退。') }}</text>
      </view>
      <!-- 一排酒搭子从桌沿后面探出头，中间空一个位子 -->
      <view class="crew">
        <view v-for="(m, i) in crew" :key="i" class="peek" :style="{ animationDelay: `${i * 90}ms, ${600 + i * 330}ms` }"><image v-if="m" class="peek-i" :src="`/static/art/mate-${m}.svg`" mode="aspectFit" /></view>
        <view class="you" :class="lang"><text class="disp">{{ t('你') }}</text></view>
      </view>
    </view>

    <view class="sheet">
      <scroll-view scroll-x scroll-with-animation :show-scrollbar="false" class="filters" :scroll-into-view="near">
        <text v-for="(d, i) in districts" :id="`d${i}`" :key="d" class="chip" :class="{ on: district === d }" @click="pick(d)">{{ t(d || '全上海') }}</text>
      </scroll-view>
      <PartyCard v-for="p in list" :key="p.id" :party="p" />
      <view v-if="!loading && !list.length" class="none">
        <Mate :index="5" :size="220" />
        <text class="disp none-h">{{ t('这儿还没人开局') }}</text>
        <text class="none-p">{{ t('换个区看看，或者先去玩两把游戏。') }}</text>
        <button class="btn none-b" @click="toGames">{{ t('去玩游戏') }}</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { lang, t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onPullDownRefresh, onShow } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import Mate from '@/components/Mate.vue';
import PartyCard from '@/components/PartyCard.vue';
import TopBar from '@/components/TopBar.vue';

const crew = ['cherry', 'lemon', '', 'beer', 'berry'];
const districts = ['', '黄浦', '静安', '徐汇', '长宁', '浦东'];
const district = ref('');
/** 点中一个区，就把它前一个滑到最左边，两头藏着的区都会露出来 */
const near = computed(() => (district.value ? `d${districts.indexOf(district.value) - 1}` : ''));
const list = ref<Party[]>([]);
const loading = ref(true);

async function load() {
  loading.value = true;
  try {
    list.value = await api.parties(district.value ? { district: district.value } : {});
  } finally {
    loading.value = false;
    uni.stopPullDownRefresh();
  }
}
function pick(d: string) {
  district.value = d;
  load();
}
const toGames = () => uni.switchTab({ url: '/pages/games/games' });
onShow(load);
onPullDownRefresh(load);
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; background: $paper; }
.hero { position: relative; overflow: hidden; background: $blue; color: $white; }
.words { padding: 8rpx 40rpx 0; display: flex; flex-direction: column; }
.h { font-size: 148rpx; line-height: 1.04; letter-spacing: -4rpx; }
.sub { margin-top: 18rpx; font-size: 30rpx; font-weight: 700; }
.crew { position: relative; margin: 26rpx -26rpx 0; padding-bottom: 22rpx; display: flex; justify-content: space-between; }
.peek { width: 224rpx; height: 224rpx; margin: 0 -14rpx; animation: up .5s cubic-bezier(.2, 1.6, .4, 1) backwards, bob 2.600s ease-in-out infinite; }
.peek-i { width: 100%; height: 100%; }
.you { position: absolute; left: 50%; bottom: 92rpx; width: 156rpx; height: 156rpx; margin-left: -78rpx; border-radius: 50%; background: $yellow; color: $ink; display: flex; align-items: center; justify-content: center; font-size: 84rpx; line-height: 1; animation: call 1.600s ease-in-out infinite; &.en { font-size: 62rpx; } }
.sheet { position: relative; margin-top: -48rpx; padding-top: 34rpx; border-radius: 52rpx 52rpx 0 0; background: $paper; }
/* 中文六个区正好一屏放下；英文放不下，左右滑 */
.filters { white-space: nowrap; }
.chip { display: inline-block; padding: 18rpx 24rpx; margin: 0 10rpx 28rpx 0; &:first-child { margin-left: 24rpx; } &:last-child { margin-right: 24rpx; } border-radius: 999rpx; background: $white; font-size: 28rpx; font-weight: 700; &.on { background: $ink; color: $white; } }
.none { display: flex; flex-direction: column; align-items: center; padding: 60rpx 40rpx 100rpx; text-align: center; }
.none-h { font-size: 52rpx; margin-top: 24rpx; }
.none-p { margin: 8rpx 0 36rpx; font-weight: 600; opacity: .65; }
.none-b { padding: 0 70rpx; }
@keyframes up { from { transform: translateY(200rpx); } }
@keyframes bob { 0%, 100% { transform: none; } 50% { transform: translateY(-14rpx) rotate(3deg); } }
@keyframes call { 0%, 100% { transform: scale(.92); } 50% { transform: scale(1.06); } }
</style>
