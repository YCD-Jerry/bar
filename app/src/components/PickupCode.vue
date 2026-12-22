<template>
  <view class="card">
    <image v-if="src" class="qr" :src="src" mode="aspectFit" />
    <text class="disp digits">{{ digits || '··· ···' }}</text>
    <text class="tip">{{ stuck ? t('网不太好，正在重试') : t('{n} 秒后换新码', { n: left }) }}</text>
    <text v-if="slow" class="slow">{{ t('等了 {n} 分钟还没人接？直接打电话，或者申请售后。', { n: waitHint }) }}</text>
  </view>
</template>

<script setup lang="ts">
// 到店动态码：二维码和 6 位数字是同一个码，到点自动换新。
import { t } from '@/utils/i18n';
import { computed, onUnmounted, ref } from 'vue';
import qrcode from 'qrcode-generator';
import { api } from '@/api';
import { pickupText } from '@/utils/pickup';

const props = defineProps<{ orderNo: string; arrivedAt: string }>();
const src = ref('');
const code = ref('');
const left = ref(0);
const waitHint = ref(0);
const stuck = ref(false);
const now = ref(Date.now());
const digits = computed(() => code.value && `${code.value.slice(0, 3)} ${code.value.slice(3)}`);
const slow = computed(() => waitHint.value > 0 && now.value - new Date(props.arrivedAt).getTime() > waitHint.value * 60_000);

let busy = false;
async function load() {
  if (busy) return;
  busy = true;
  try {
    const r = await api.pickupCode(props.orderNo);
    const qr = qrcode(0, 'M');
    qr.addData(pickupText(r.partyId, r.code));
    qr.make();
    src.value = qr.createDataURL(8, 0); // GIF，小程序和网页的 image 都认
    code.value = r.code;
    left.value = r.refreshIn;
    waitHint.value = r.waitHintMin;
    stuck.value = false;
  } catch {
    stuck.value = true; // 断网，或者刚被接到（订单页会自己刷新）
    left.value = 3;
  } finally {
    busy = false;
  }
}
load();
const timer = setInterval(() => {
  now.value = Date.now();
  if (left.value > 0) left.value--;
  if (left.value <= 0) load();
}, 1000);
onUnmounted(() => clearInterval(timer));
</script>

<style lang="scss" scoped>
.card { display: flex; flex-direction: column; align-items: center; margin: 20rpx 0; padding: 44rpx 34rpx 36rpx; border-radius: 52rpx; background: $white; color: $ink; }
.qr { width: 380rpx; height: 380rpx; image-rendering: pixelated; }
.digits { margin-top: 26rpx; font-size: 96rpx; line-height: 1.1; }
.tip { margin-top: 6rpx; font-size: 26rpx; font-weight: 600; opacity: .6; }
.slow { margin-top: 20rpx; font-size: 28rpx; font-weight: 700; line-height: 1.5; text-align: center; }
</style>
