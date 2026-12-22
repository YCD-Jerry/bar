<template>
  <view class="page">
    <!-- 上半屏就是这张桌子：改人数，座位跟着变 -->
    <view class="top">
      <TopBar :title="t('发新局')" back />
      <PartyTable class="table" large :joined="0" :max="maxPeople" :min="minPeople" :invite="false" :label="t('坐满 ¥{n}', { n: maxPeople * (Number(quote) || 0) })" />
      <text class="sum">{{ breakEven ? t('坐 {n} 位就回本', { n: breakEven }) : t('坐满时你能到手这么多') }}</text>
    </view>

    <view class="form">
      <view class="pair">
        <view class="half step">
          <text class="step-l">{{ t('几人成局') }}</text>
          <view class="step-r"><text class="disp op" @click="setMin(-1)">-</text><text class="disp n">{{ minPeople }}</text><text class="disp op" @click="setMin(1)">+</text></view>
        </view>
        <view class="half step">
          <text class="step-l">{{ t('最多几人') }}</text>
          <view class="step-r"><text class="disp op" @click="setMax(-1)">-</text><text class="disp n">{{ maxPeople }}</text><text class="disp op" @click="setMax(1)">+</text></view>
        </view>
      </view>

      <view class="field">
        <text class="label">{{ t('给这桌起个名字') }}</text>
        <input class="input" v-model="form.title" :placeholder="t('比如：周六电音卡座')" maxlength="64" />
      </view>
      <view class="field">
        <text class="label">{{ t('什么时候开场') }}</text>
        <view class="pair">
          <picker class="half" mode="date" :value="date" :start="today" @change="(e: any) => (date = e.detail.value)"><view class="input" :class="{ ph: !date }">{{ date || t('选日期') }}</view></picker>
          <picker class="half" mode="time" :value="clock" @change="(e: any) => (clock = e.detail.value)"><view class="input">{{ clock }}</view></picker>
        </view>
        <text class="hint">{{ t('开场前 2 小时停止报名。到时付款人数不够，自动全额退款。') }}</text>
      </view>
      <view class="field">
        <text class="label">{{ t('客人可以几点到') }}</text>
        <view class="slots">
          <text v-for="(s, i) in choices" :key="i" class="slot" :class="{ on: picked.includes(i) }" @click="toggle(i)">{{ dateTime(s) }}</text>
        </view>
        <text class="hint">{{ t('可以多选，客人报名时从里面挑一个。') }}</text>
      </view>
      <view class="field">
        <text class="label">{{ t('在哪儿碰头') }}</text>
        <input class="input" v-model="form.meetPoint" :placeholder="t('比如：正门内服务台旁')" maxlength="120" />
      </view>
      <view class="field">
        <text class="label">{{ t('客人怎么找你') }}</text>
        <view class="pair">
          <input class="input half" v-model="form.contactPhone" type="number" :placeholder="t('电话')" maxlength="20" />
          <input class="input half" v-model="form.contactWechat" :placeholder="t('微信号')" maxlength="64" />
        </view>
        <text class="hint">{{ t('至少填一个。付了款的客人才看得到。') }}</text>
      </view>
      <view class="field">
        <text class="label">{{ t('坐哪儿') }}</text>
        <view class="pair">
          <text v-for="x in types" :key="x" class="pick" :class="{ on: form.tableType === x }" @click="form.tableType = x">{{ t(x) }}</text>
        </view>
      </view>
      <view class="field">
        <text class="label">{{ t('每人收多少') }}</text>
        <input class="input" v-model="quote" type="number" :placeholder="t('多少元')" />
        <text class="hint">{{ priceHint }}</text>
      </view>
      <view class="field">
        <text class="label">{{ t('卡座成本') }}</text>
        <input class="input" v-model="cost" type="digit" :placeholder="t('多少元，选填')" />
        <text class="hint">{{ t('只有你自己看得到，用来算回本。') }}</text>
      </view>
      <view class="field">
        <text class="label">{{ t('还有什么要说的') }}</text>
        <textarea class="input area" v-model="form.description" :placeholder="t('酒水套餐、着装要求')" />
      </view>
      <button class="btn submit" :disabled="!form.title || !date || !priceOk || !pickupOk || busy" @click="submit">{{ t('发出去') }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { t } from '@/utils/i18n';
import { say } from '@/utils/screen';
import { computed, reactive, ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { api } from '@/api';
import PartyTable from '@/components/PartyTable.vue';
import TopBar from '@/components/TopBar.vue';
import { dateTime } from '@/utils/format';
import { slotChoices } from '@/utils/pickup';

const LIMIT = 50; // 与后端一致
const types = ['卡座', '散台', '包厢']; // 存进数据库的是中文，显示时再翻
const form = reactive({ title: '', tableType: '卡座', description: '', meetPoint: '', contactPhone: '', contactWechat: '' });
const minPeople = ref(6);
const maxPeople = ref(10);
const cost = ref('');
const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const date = ref('');
const clock = ref('22:00');
const busy = ref(false);
// 报价由组局人定，平台服务费另加。先用后端给的默认值，单位都换成元
const quote = ref('');
const fee = ref(0);
const quoteMax = ref(0);
onLoad(async () => {
  const x = await api.pricing();
  fee.value = x.serviceFee / 100;
  quoteMax.value = x.quoteMax / 100;
  quote.value ||= String(x.quote / 100);
});
const priceOk = computed(() => {
  const n = Number(quote.value);
  return Number.isInteger(n) && n >= 1 && n <= quoteMax.value;
});
const priceHint = computed(() => {
  if (!quoteMax.value) return '';
  if (!priceOk.value) return t('填 1 到 {n} 的整数。', { n: quoteMax.value });
  return t('平台加 {f} 元服务费，客人一共付 {n} 元。你到手的是报价这部分。', { f: fee.value, n: Number(quote.value) + fee.value });
});
const breakEven = computed(() => (priceOk.value ? Math.ceil(Number(cost.value || 0) / Number(quote.value)) : 0));

// 到店时间跟着开场时间走，记的是第几个选项，改了开场时间不用重选
const startAt = computed(() => new Date(`${date.value || today}T${clock.value}:00+08:00`));
const choices = computed(() => slotChoices(startAt.value).map((d) => d.toISOString()));
const picked = ref([1]); // 默认就是开场时间
const toggle = (i: number) => (picked.value = picked.value.includes(i) ? picked.value.filter((x) => x !== i) : [...picked.value, i]);
const pickupOk = computed(() => picked.value.length > 0 && !!form.meetPoint.trim() && !!(form.contactPhone.trim() || form.contactWechat.trim()));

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
      quote: Number(quote.value) * 100,
      tableCost: Math.round(Number(cost.value || 0) * 100),
      minPeople: minPeople.value,
      maxPeople: maxPeople.value,
      startAt: startAt.value.toISOString(),
      slots: picked.value.map((i) => choices.value[i]),
    });
    say(t('局发出去了'), { note: t('等人来坐满这一桌') });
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
.slots { display: flex; flex-wrap: wrap; margin: 0 -8rpx; }
.slot { margin: 8rpx; padding: 0 30rpx; height: 84rpx; line-height: 84rpx; border-radius: 999rpx; background: $white; font-size: 30rpx; font-weight: 700; &.on { background: $ink; color: $white; } }
.submit { margin-top: 56rpx; height: 116rpx; line-height: 116rpx; font-size: 44rpx; }
</style>
