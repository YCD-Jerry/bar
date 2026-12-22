<template>
  <view class="mate" :style="{ width: size + 'rpx', height: size + 'rpx', background: ring ? m.bg : 'transparent' }">
    <image class="mate-img" :class="{ inset: ring }" :src="mateSrc(index)" mode="aspectFit" />
  </view>
</template>

<script setup lang="ts">
// 酒搭子头像。ring=true 时带圆形底色。
import { computed } from 'vue';
import { mateAt, mateSrc } from '@/utils/mates';

const props = withDefaults(defineProps<{ index: number; size?: number; ring?: boolean }>(), { size: 88, ring: false });
const m = computed(() => mateAt(props.index));
</script>

<style lang="scss" scoped>
.mate { flex: none; display: flex; align-items: center; justify-content: center; border-radius: 50%; }
.mate-img { width: 100%; height: 100%; &.inset { width: 78%; height: 78%; } }
</style>
