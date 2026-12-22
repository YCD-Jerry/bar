<template>
  <Quiz id="emoji" :bank="bank" prompt="说的是哪个词？">
    <template #default="{ q }"><text class="faces">{{ q }}</text></template>
  </Quiz>
</template>

<script setup lang="ts">
// 表情猜词：几个表情拼一个成语或俗语，四选一。
import Quiz from './components/Quiz.vue';
import { content } from './content-pick.js';

const bank = content().EMOJI_BANK;
</script>

<style lang="scss" scoped>
.faces { font-size: 116rpx; line-height: 1.2; letter-spacing: 6rpx; white-space: nowrap; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
