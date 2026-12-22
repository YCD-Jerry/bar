<template>
  <view class="page">
    <!-- 上半屏就是这张桌子：改人数，座位跟着变 -->
    <view class="top">
      <TopBar title="发新局" back />
      <PartyTable class="table" large :joined="0" :max="maxPeople" :min="minPeople" :invite="false" :label="`坐满 ¥${maxPeople * 100}`" />
      <text class="sum">{{ breakEven ? `坐 ${breakEven} 位就回本` : '坐满时你能到手这么多' }}</text>
    </view>

    <view class="form">
      <view class="pair">
        <view class="half step">
          <text class="step-l">几人成局</text>
          <view class="step-r"><text class="disp op" @click="setMin(-1)">-</text><text class="disp n">{{ minPeople }}</text><text class="disp op" @click="setMin(1)">+</text></view>
        </view>
        <view class="half step">
          <text class="step-l">最多几人</text>
          <view class="step-r"><text class="disp op" @click="setMax(-1)">-</text><text class="disp n">{{ maxPeople }}</text><text class="disp op" @click="setMax(1)">+</text></view>
        </view>
      </view>

      <view class="field">
        <text class="label">给这桌起个名字</text>
        <input class="input" v-model="form.title" placeholder="比如：周六电音卡座" maxlength="64" />
      </view>
      <view class="field">
        <text class="label">什么时候开场</text>
        <view class="pair">
          <picker class="half" mode="date" :value="date" :start="today" @change="(e: any) => (date = e.detail.value)"><view class="input" :class="{ ph: !date }">{{ date || '选日期' }}</view></picker>
          <picker class="half" mode="time" :value="clock" @change="(e: any) => (clock = e.detail.value)"><view class="input">{{ clock }}</view></picker>
        </view>
        <text class="hint">开场前 2 小时停止报名。到时付款人数不够，自动全额退款。</text>
      </view>
      <view class="field">
        <text class="label">坐哪儿</text>
        <view class="pair">
          <text v-for="t in types" :key="t" class="pick" :class="{ on: form.tableType === t }" @click="form.tableType = t">{{ t }}</text>
        </view>
      </view>
      <view class="field">
        <text class="label">卡座成本</text>
        <input class="input" v-model="cost" type="digit" placeholder="多少元，选填" />
        <text class="hint">只有你自己看得到，用来算回本。</text>
      </view>
      <view class="field">
        <text class="label">还有什么要说的</text>
        <textarea class="input area" v-model="form.description" placeholder="酒水套餐、着装要求" />
      </view>
      <button class="btn submit" :disabled="!form.title || !date || busy" @click="submit">发出去</button>
      <text class="hint mid">客人统一付 138 元一位，你每位到手 100 元。</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { say } from '@/utils/screen';
import { computed, reactive, ref } from 'vue';
import { api } from '@/api';
import PartyTable from '@/components/PartyTable.vue';
import TopBar from '@/components/TopBar.vue';

const LIMIT = 50; // 与后端一致
const types = ['卡座', '散台', '包厢'];
const form = reactive({ title: '', tableType: '卡座', description: '' });
const minPeople = ref(6);
const maxPeople = ref(10);
const cost = ref('');
const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = ref('');
const clock = ref('22:00');
const busy = ref(false);
const breakEven = computed(() => Math.ceil(Number(cost.value || 0) / 100));

// 成局人数不能超过上限，调一个会带着另一个走
function setMin(n: number) {
  minPeople.value = Math.min(LIMIT, Math.max(1, minPeople.value + n));
  maxPeople.value = Math.max(maxPeople.value, minPeople.value);
}
function setMax(n: number) {
  maxPeople.value = Math.min(LIMIT, Math.max(1, maxPeople.value + n));
  minPeople.value = Math.min(minPeople.value, maxPeople.value);
}

async function submit() {
  busy.value = true;
  try {
    const p = await api.createParty({
      ...form,
      tableCost: Math.round(Number(cost.value || 0) * 100),
      minPeople: minPeople.value,
      maxPeople: maxPeople.value,
      startAt: new Date(`${date.value}T${clock.value}:00+08:00`).toISOString(),
    });
    say('局发出去了', { note: '等人来坐满这一桌' });
    uni.redirectTo({ url: `/organizer/detail?id=${p.id}` });
  } finally {
    busy.value = false;
  }
}
</script>

<style lang="scss" scoped>
@import '@/styles/form.scss';
.page { min-height: 100vh; background: $paper; color: $ink; }
.top { padding-bottom: 40rpx; border-radius: 0 0 60rpx 60rpx; background: $lime; }
.table { display: block; margin-top: 16rpx; }
.sum { display: block; margin-top: 28rpx; text-align: center; font-size: 32rpx; font-weight: 800; }
.form { padding: 24rpx 32rpx calc(60rpx + env(safe-area-inset-bottom)); }
.step { box-sizing: border-box; padding: 26rpx 22rpx 24rpx; border-radius: 44rpx; background: $white; }
.step-l { display: block; padding-left: 10rpx; font-size: 28rpx; font-weight: 700; opacity: .7; }
.step-r { display: flex; align-items: center; justify-content: space-between; margin-top: 14rpx; }
.op { width: 80rpx; height: 80rpx; line-height: 76rpx; border-radius: 50%; background: $ink; color: $white; text-align: center; font-size: 46rpx; &:active { transform: scale(.9); } }
.n { font-size: 68rpx; line-height: 1; }
.pick { flex: 1; height: 100rpx; line-height: 100rpx; border-radius: 34rpx; background: $white; text-align: center; font-size: 32rpx; font-weight: 700; & + & { margin-left: 16rpx; } &.on { background: $ink; color: $white; } }
.submit { margin-top: 56rpx; height: 116rpx; line-height: 116rpx; font-size: 44rpx; }
.mid { margin-top: 22rpx; text-align: center; }
</style>
