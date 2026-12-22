<template>
  <view>
    <view class="card">
      <view class="label">标题</view>
      <input class="input" v-model="form.title" placeholder="例如：周六电音卡座 · 8 缺 5" maxlength="64" />
      <view class="label">台位类型</view>
      <picker :range="types" @change="(e: any) => (form.tableType = types[Number(e.detail.value)])">
        <view class="input">{{ form.tableType }}</view>
      </picker>
      <view class="label">卡座买断成本（元，仅自己可见，用于算回本）</view>
      <input class="input" v-model="cost" type="digit" placeholder="1000" />
      <view class="row two">
        <view><view class="label">最低成局人数</view><input class="input" v-model="form.minPeople" type="number" /></view>
        <view><view class="label">最多人数</view><input class="input" v-model="form.maxPeople" type="number" /></view>
      </view>
      <view class="label">开场时间</view>
      <view class="row two">
        <picker mode="date" :value="date" @change="(e: any) => (date = e.detail.value)"><view class="input">{{ date || '选择日期' }}</view></picker>
        <picker mode="time" :value="clock" @change="(e: any) => (clock = e.detail.value)"><view class="input">{{ clock }}</view></picker>
      </view>
      <view class="muted">默认开场前 2 小时截止报名；截止时已付款人数不足将自动全额退款</view>
      <view class="label">说明</view>
      <textarea class="input area" v-model="form.description" placeholder="酒水套餐、男女比例、着装要求…" />
    </view>
    <view class="card muted">用户价统一 ¥138/人，你每人到手 ¥100。回本需 {{ breakEven }} 人。</view>
    <button class="btn submit" :disabled="!form.title || !date" @click="submit">发布</button>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { api } from '@/api';

const types = ['卡座', '散台', '包厢'];
const form = reactive({ title: '', tableType: '卡座', minPeople: '6', maxPeople: '10', description: '' });
const cost = ref('');
const date = ref('');
const clock = ref('22:00');
const breakEven = computed(() => (cost.value ? Math.ceil(Number(cost.value) / 100) : '-'));

async function submit() {
  const startAt = new Date(`${date.value}T${clock.value}:00+08:00`).toISOString();
  const p = await api.createParty({
    title: form.title,
    tableType: form.tableType,
    tableCost: Math.round(Number(cost.value || 0) * 100),
    minPeople: Number(form.minPeople),
    maxPeople: Number(form.maxPeople),
    startAt,
    description: form.description,
  });
  uni.showToast({ title: '已发布' });
  uni.redirectTo({ url: `/organizer/detail?id=${p.id}` });
}
</script>

<style lang="scss" scoped>
.label { margin: 24rpx 0 12rpx; }
.input { background: $paper; border-radius: 20rpx; min-height: 88rpx; line-height: 88rpx; padding: 0 24rpx; color: $text; }
.area { line-height: 1.5; padding: 20rpx 24rpx; height: 200rpx; width: auto; }
.two > view, .two > picker { flex: 1; margin-right: 16rpx; &:last-child { margin-right: 0; } }
.submit { margin: 0 24rpx 60rpx; }
</style>
