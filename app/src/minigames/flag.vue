<template>
  <Quiz id="flag" :bank="bank" prompt="这是哪个国家？">
    <template #default="{ q }"><image class="flag" :src="`/minigames/static/flags/${q}.svg`" mode="aspectFit" /></template>
  </Quiz>
</template>

<script setup lang="ts">
// 猜国旗：四选一，干扰项优先挑同一个大洲的。
import Quiz from './components/Quiz.vue';
import { content } from './content-pick.js';

const bank = content().FLAG_BANK;
</script>

<style lang="scss" scoped>
.flag { width: 440rpx; height: 330rpx; border: 4rpx solid #e4e6ec; border-radius: 20rpx; }
.short .flag { width: 360rpx; height: 270rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
