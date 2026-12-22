<template>
  <view v-if="o" class="page" :style="{ background: tone }">
    <TopBar back />
    <view class="head">
      <text class="disp h">{{ t(say.h) }}</text>
      <text class="p">{{ t(say.p, { t: say.at ? dateTime(say.at) : when(o.payExpireAt) }) }}</text>
    </view>
    <view class="seat"><Mate :index="user?.id ?? 0" :size="300" /></view>

    <view class="sheet">
      <view class="info" @click="goParty">
        <view class="col"><text class="disp-dyn title">{{ o.party?.title }}</text><text class="soft">{{ o.party && t('{t} 开场', { t: when(o.party.startAt) }) }}</text></view>
        <image class="go" src="/static/art/i-go.svg" mode="aspectFit" />
      </view>
      <view class="info" @click="goBar">
        <view class="ico" style="background: #ff8fbf"><image src="/static/art/i-pin.svg" mode="aspectFit" /></view>
        <view class="col"><text class="strong">{{ o.party?.bar?.name }}</text><text class="soft">{{ o.party?.bar?.address }}</text></view>
        <image class="go" src="/static/art/i-go.svg" mode="aspectFit" />
      </view>
      <PickupCode v-if="waiting" :order-no="o.orderNo" :arrived-at="o.arrivedAt!" />
      <view v-if="o.status === 'paid'" class="meet">
        <view class="meet-r"><text class="soft">{{ t('到店时间') }}</text><text class="disp meet-t">{{ dateTime(o.arriveAt || o.party!.startAt) }}</text></view>
        <view v-if="o.party?.meetPoint" class="meet-r"><text class="soft">{{ t('碰头的地方') }}</text><text class="strong">{{ o.party.meetPoint }}</text></view>
        <view v-if="o.contact?.phone || o.contact?.wechat" class="ways">
          <view v-if="o.contact.phone" class="way" hover-class="pressed" @click="call"><text class="soft">{{ t('打电话') }}</text><text class="strong">{{ o.contact.phone }}</text></view>
          <view v-if="o.contact.wechat" class="way" hover-class="pressed" @click="copy"><text class="soft">{{ t('复制微信号') }}</text><text class="strong">{{ o.contact.wechat }}</text></view>
        </view>
      </view>
      <button v-if="canArrive" class="btn act here" :disabled="tooEarly || busy" @click="arrive">{{ tooEarly ? t('{t} 起可以点「我到了」', { t: dateTime(o.arriveOpensAt!) }) : t('我到了') }}</button>

      <view class="bill">
        <view class="row"><text>{{ t(o.paidAt ? '实付' : '应付') }}</text><text class="disp amt">¥{{ yuan(o.amount) }}</text></view>
        <template v-if="o.party?.quote">
          <view class="row small"><text>{{ t('组局人报价') }}</text><text>¥{{ yuan(o.party.quote) }}</text></view>
          <view class="row small"><text>{{ t('平台服务费') }}</text><text>¥{{ yuan(o.party.serviceFee) }}</text></view>
        </template>
        <view class="row small"><text>{{ t('订单号') }}</text><text>{{ o.orderNo }}</text></view>
        <view v-if="o.refundReason" class="row small"><text>{{ t('原因') }}</text><text class="reason">{{ tServer(o.refundReason) }}</text></view>
      </view>

      <button v-if="o.status === 'pending'" class="btn act" @click="pay">{{ t('去支付') }}</button>
      <button v-if="o.status === 'completed'" class="btn act" @click="afterSale">{{ t('申请售后') }}</button>
      <view v-if="canCancel" class="quit" @click="cancel">{{ t('不去了，取消报名') }}</view>
      <view v-if="o.status === 'paid'" class="quit" @click="afterSale">{{ t('有问题，申请售后') }}</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ask, t, tServer } from '@/utils/i18n';
import { say as tell } from '@/utils/screen';
import { computed, ref } from 'vue';
import { onHide, onLoad, onShow, onUnload } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Order } from '@/api/types';
import Mate from '@/components/Mate.vue';
import PickupCode from '@/components/PickupCode.vue';
import TopBar from '@/components/TopBar.vue';
import { userStore } from '@/store/user';
import { dateTime, partyTone, when, yuan } from '@/utils/format';
import { payOrder } from '@/utils/pay';

const o = ref<Order>();
const user = computed(() => userStore.user);
let no = '';
const load = async () => (o.value = await api.order(no));
onLoad((q) => (no = String(q?.no)));

const canArrive = computed(() => o.value!.status === 'paid' && o.value!.party?.status === 'confirmed' && !o.value!.arrivedAt);
const now = ref(Date.now());
const tooEarly = computed(() => !!o.value!.arriveOpensAt && new Date(o.value!.arriveOpensAt).getTime() > now.value);
/** 到了、还没被接到：出示动态码，同时盯着订单，被接到就换成“接到你了” */
const waiting = computed(() => o.value!.status === 'paid' && !!o.value!.arrivedAt && !o.value!.verifiedAt);
let timer: ReturnType<typeof setInterval> | undefined;
const stop = () => clearInterval(timer);
onShow(() => {
  load();
  stop();
  timer = setInterval(() => {
    now.value = Date.now();
    if (o.value && waiting.value) api.orderQuietly(no).then((x) => (o.value = x), () => undefined);
  }, 5000);
});
onHide(stop);
onUnload(stop);

const over = computed(() => ['cancelled', 'refunded'].includes(o.value!.status));
const tone = computed(() => (over.value ? '#d9dbe2' : partyTone(o.value!.partyId)));
const say = computed((): { h: string; p: string; at?: string } => {
  const x = o.value!;
  switch (x.status) {
    case 'pending': return { h: '位子先给你留着', p: '{t} 前付款，过时就让给别人了。' };
    case 'paid':
      if (x.verifiedAt) return { h: '接到你了', p: '{t} 接到的。有哪里不对，随时可以申请售后。', at: x.verifiedAt };
      if (x.arrivedAt) return { h: '等人来接你', p: '组局人打开名单就能看到你。见到本人，再给他看这个码。' };
      return x.party?.status === 'confirmed'
      ? { h: '成局了，到场见', p: '人数够了，准时来就行。' }
      : { h: '你坐上这桌了', p: '等人凑齐就成局，没凑齐全额退。' };
    case 'completed': return { h: '这局喝完了', p: '有哪里不对，可以申请售后。' };
    case 'refunding': return { h: '钱正在退回', p: '支付平台确认后原路退回，不用再操作。' };
    case 'refunded': return { h: '钱已经退了', p: '原路退回，到账时间看你的付款方式。' };
    default: return { h: '这单取消了', p: '位子已经放出去了。' };
  }
});
// 与后端规则一致：待支付随时可取消；已支付只能在成局前、截止前取消
const canCancel = computed(() => {
  const x = o.value!;
  if (x.status === 'pending') return true;
  return x.status === 'paid' && x.party?.status !== 'confirmed' && new Date(x.party!.deadlineAt).getTime() > Date.now();
});

const goParty = () => uni.navigateTo({ url: `/pages/party/detail?id=${o.value!.partyId}` });
const goBar = () => uni.navigateTo({ url: `/pages/bar/detail?id=${o.value!.party!.barId}` });

const busy = ref(false);
async function arrive() {
  busy.value = true;
  try {
    o.value = await api.arrive(no);
  } catch {
    load(); // 提示已经弹过了，这里把页面换成最新状态
  } finally {
    busy.value = false;
  }
}
const call = () => uni.makePhoneCall({ phoneNumber: o.value!.contact!.phone, fail: () => undefined });
const copy = () => uni.setClipboardData({ data: o.value!.contact!.wechat, showToast: false, success: () => tell(t('微信号复制好了'), { note: t('去微信里加他'), art: 'mate-mint' }) });

async function pay() {
  await payOrder(no).catch(() => tell(t('还没付成'), { note: t('座位给你留 15 分钟'), art: 'mate-peanut' }));
  load();
}
async function cancel() {
  if (!(await ask(t('取消报名？'), t(o.value!.status === 'pending' ? '位子会放给别人。' : '位子会放给别人，钱全额原路退回。')))) return;
  await api.cancelOrder(no);
  load();
}
function afterSale() {
  // TODO: 做成独立售后页（选择类型 + 上传凭证图片）
  uni.showModal({
    title: t('申请售后'),
    editable: true,
    placeholderText: t('请描述问题，如到场无座、酒水不符'),
    confirmText: t('发送'),
    cancelText: t('返回'),
    success: async (r: { confirm: boolean; content?: string }) => {
      if (!r.confirm || !r.content) return;
      await api.afterSale({ orderNo: no, category: 'other', content: r.content });
      tell(t('收到了'), { note: t('客服会尽快找你'), art: 'mate-mint' });
    },
  } as any);
}
</script>

<style lang="scss" scoped>
.page { min-height: 100vh; display: flex; flex-direction: column; color: $ink; }
.head { position: relative; z-index: 1; display: flex; flex-direction: column; padding: 12rpx 40rpx 0; }
.h { max-width: 640rpx; font-size: 92rpx; line-height: 1.08; letter-spacing: -2rpx; }
.p { max-width: 460rpx; margin-top: 18rpx; font-size: 30rpx; font-weight: 600; line-height: 1.5; }
.seat { align-self: flex-end; height: 262rpx; margin: -40rpx 24rpx 0 0; overflow: hidden; }
.sheet { flex: 1; padding: 30rpx 24rpx calc(60rpx + env(safe-area-inset-bottom)); border-radius: 52rpx 52rpx 0 0; background: $paper; }
.info { display: flex; align-items: center; padding: 18rpx 14rpx; }
.title { font-size: 46rpx; line-height: 1.2; }
.ico { flex: none; width: 92rpx; height: 92rpx; border-radius: 30rpx; display: flex; align-items: center; justify-content: center; margin-right: 26rpx; image { width: 46rpx; height: 46rpx; } }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.strong { font-size: 34rpx; font-weight: 800; }
.soft { font-size: 26rpx; font-weight: 500; opacity: .6; margin-top: 2rpx; }
.go { flex: none; width: 32rpx; height: 32rpx; }
.meet { margin: 20rpx 0; padding: 30rpx 34rpx; border-radius: 44rpx; background: $white; }
.meet-r { display: flex; flex-direction: column; & + & { margin-top: 20rpx; } }
.meet-t { font-size: 52rpx; line-height: 1.2; }
.ways { display: flex; margin: 26rpx -10rpx 0; }
.way { flex: 1; min-width: 0; display: flex; flex-direction: column; margin: 0 10rpx; padding: 20rpx 26rpx; border-radius: 34rpx; background: $paper; .strong { font-size: 30rpx; word-break: break-all; } }
.pressed { transform: scale(.96); }
.here { margin-bottom: 20rpx; &[disabled] { font-size: 32rpx; } }
.bill { margin: 20rpx 0 36rpx; padding: 26rpx 34rpx; border-radius: 44rpx; background: $white; font-size: 30rpx; font-weight: 700; }
.amt { font-size: 60rpx; }
.small { margin-top: 12rpx; font-size: 26rpx; font-weight: 500; opacity: .65; }
.reason { max-width: 460rpx; text-align: right; }
.act { height: 112rpx; line-height: 112rpx; font-size: 42rpx; }
.quit { padding: 24rpx; text-align: center; font-size: 30rpx; font-weight: 700; opacity: .6; }
</style>
