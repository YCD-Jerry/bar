<template>
  <view v-if="p" class="page" :style="{ background: tone }">
    <TopBar back />
    <view class="head">
      <text class="disp-dyn title">{{ p.title }}</text>
      <text class="when">{{ t('{t} 开场，{s}', { t: when(p.startAt), s: t(PARTY_STATUS[p.status]) }) }}</text>
    </view>
    <PartyTable large :joined="p.joinedCount" :offline="p.offlineCount" :max="p.maxPeople" :min="p.minPeople" :seed="p.id" :open="p.status === 'open'" :invite="false" :label="recruiting ? '' : t(PARTY_STATUS[p.status])" />

    <view class="sheet">
      <view v-if="p.status !== 'cancelled'" class="even">
        <view class="fill" :style="{ width: Math.min(p.breakEven ?? 0, 1) * 100 + '%' }" />
        <view class="even-in">
          <text class="disp even-h">{{ evenText }}</text>
          <text class="even-p">{{ t(p.tableCost ? '{n} 人付了款，到手 ¥{m}，成本 ¥{c}' : '{n} 人付了款，到手 ¥{m}', { n: p.paidCount, m: yuan(p.earned), c: yuan(p.tableCost) }) }}</text>
        </view>
      </view>

      <view v-if="live" class="tools">
        <!-- #ifdef MP-WEIXIN -->
        <button class="btn tool" open-type="share">{{ t('叫人来') }}</button>
        <!-- #endif -->
        <!-- #ifndef MP-WEIXIN -->
        <button class="btn tool" @click="copyInvite(p)">{{ t('叫人来') }}</button>
        <!-- #endif -->
        <button class="btn tool pale" @click="edit">{{ t('改一改') }}</button>
      </view>
      <view v-if="live" class="offline">
        <view class="col off-l"><text class="strong">{{ t('线下约好的人') }}</text><text class="soft">{{ t('只占座位，不算进成局人数') }}</text></view>
        <view class="step"><text class="disp op" :class="{ off: !p.offlineCount }" @click="setOffline(-1)">-</text><text class="disp n">{{ p.offlineCount ?? 0 }}</text><text class="disp op" :class="{ off: full }" @click="setOffline(1)">+</text></view>
      </view>

      <view v-if="p.status === 'confirmed'" class="pick">
        <text class="disp pick-h">{{ waitingCount ? t('{n} 位到了，等你接', { n: waitingCount }) : t('见到人，核对一下码') }}</text>
        <view class="pick-r">
          <input class="input code" v-model="code" type="number" maxlength="6" :placeholder="t('6 位数字')" confirm-type="done" @confirm="check(code)" />
          <button class="btn go" :disabled="code.length !== 6 || busy" @click="check(code)">{{ t('核对') }}</button>
        </view>
        <!-- #ifndef H5 -->
        <view class="scan" @click="scan">{{ t('扫客人的二维码') }}</view>
        <!-- #endif -->
      </view>

      <text class="disp sec">{{ p.members?.length ? t('桌上有 {n} 位', { n: p.members.length }) : t(p.status === 'cancelled' ? '这桌散了' : '还没人坐下') }}</text>
      <view v-for="(m, i) in p.members" :key="m.orderNo" class="who">
        <Mate :index="p.id + i * 5" :size="92" ring />
        <view class="col"><text class="strong">{{ m.nickname }}</text><text v-if="m.arriveAt" class="soft">{{ t('{t} 到店', { t: dateTime(m.arriveAt) }) }}</text><text class="soft">{{ m.phone || t('没留手机号') }}</text></view>
        <text class="pill" :class="{ wait: m.status === 'pending' || (m.arrivedAt && !m.verifiedAt) }">{{ t(badge(m)) }}</text>
      </view>
      <text v-if="!p.members?.length" class="soft">{{ t(p.status === 'cancelled' ? '付过款的人都会收到全额退款。' : '有人报名会出现在这里。') }}</text>

      <view v-if="recruiting" class="acts">
        <button class="btn act" :disabled="p.paidCount < p.minPeople" @click="confirm">{{ p.paidCount < p.minPeople ? t('再来 {n} 人付款就能成局', { n: p.minPeople - p.paidCount }) : t('就这些人，成局') }}</button>
        <view class="quit" @click="cancel">{{ t('取消这桌，给大家退款') }}</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ask, t } from '@/utils/i18n';
import { computed, ref } from 'vue';
import { onHide, onLoad, onShareAppMessage, onShow, onUnload } from '@dcloudio/uni-app';
import { api } from '@/api';
import type { Party } from '@/api/types';
import Mate from '@/components/Mate.vue';
import PartyTable from '@/components/PartyTable.vue';
import TopBar from '@/components/TopBar.vue';
import { dateTime, ORDER_STATUS, PARTY_STATUS, partyTone, when, yuan } from '@/utils/format';
import { readPickup } from '@/utils/pickup';
import { say } from '@/utils/screen';
import { copyInvite, shareCard } from '@/utils/share';

const p = ref<Party>();
const recruiting = computed(() => ['open', 'full'].includes(p.value!.status));
const live = computed(() => recruiting.value || p.value!.status === 'confirmed');
const full = computed(() => p.value!.joinedCount + (p.value!.offlineCount ?? 0) >= p.value!.maxPeople);
const tone = computed(() => (['cancelled', 'finished'].includes(p.value!.status) ? '#d9dbe2' : partyTone(p.value!.id)));
const evenText = computed(() => {
  const x = p.value!;
  if (x.breakEven == null) return t('没填成本');
  const left = Math.ceil((x.tableCost! - x.earned!) / x.organizerPrice!);
  return left > 0 ? t('再来 {n} 位回本', { n: left }) : t('已经回本了');
});
let id = 0;
const load = async () => (p.value = await api.organizerParty(id));
onLoad((q) => (id = Number(q?.id)));

// 接人时一直开着这一页，名单每 10 秒自己更新
let timer: ReturnType<typeof setInterval> | undefined;
const stop = () => clearInterval(timer);
onShow(() => {
  load();
  stop();
  timer = setInterval(() => p.value?.status === 'confirmed' && api.organizerPartyQuietly(id).then((x) => (p.value = x), () => undefined), 10_000);
});
onHide(stop);
onUnload(stop);

onShareAppMessage(() => shareCard(p.value!));
const edit = () => uni.navigateTo({ url: `/organizer/create?id=${id}` });
let saving = false;
async function setOffline(step: number) {
  const count = (p.value!.offlineCount ?? 0) + step;
  if (saving || count < 0 || (step > 0 && full.value)) return;
  saving = true;
  try {
    p.value = await api.setOffline(id, count);
  } catch {
    load(); // 提示已经弹过了，把数字改回真实的
  } finally {
    saving = false;
  }
}

type Member = NonNullable<Party['members']>[number];
const waitingCount = computed(() => p.value!.members?.filter((m) => m.arrivedAt && !m.verifiedAt).length ?? 0);
const badge = (m: Member) => {
  if (m.status === 'pending') return '还没付款';
  if (m.verifiedAt) return '接到了';
  if (m.arrivedAt) return '到了，等你接';
  return p.value!.status === 'confirmed' ? '还没到' : ORDER_STATUS[m.status!];
};

const code = ref('');
const busy = ref(false);
/** 先查出是哪位，组局人看清楚再确认 */
async function check(c: string) {
  if (busy.value || c.length !== 6) return;
  busy.value = true;
  try {
    const who = await api.lookupPickup(id, c);
    const info = { no: who.orderNo.slice(-4), t: dateTime(who.arriveAt || p.value!.startAt) };
    if (!(await ask(t('接到 {name} 了？', { name: who.nickname }), t('订单尾号 {no}，约的 {t} 到店。确认后不能改。', info)))) return;
    await api.verifyPickup(id, who.orderNo, c);
    code.value = '';
    say(t('接到了'), { note: who.nickname });
  } catch {
    // 提示已经弹过了
  } finally {
    busy.value = false;
    load();
  }
}
function scan() {
  uni.scanCode({
    onlyFromCamera: true,
    scanType: ['qrCode'],
    success: ({ result }) => {
      const hit = readPickup(result);
      if (!hit) return say(t('这不是到店码'), { note: t('让客人打开订单页'), art: 'mate-lemon' });
      if (hit.partyId !== id) return say(t('这是另一桌的客人'), { note: t('看看他报的是哪一局'), art: 'mate-lemon' });
      check(hit.code);
    },
    fail: () => undefined,
  });
}

async function confirm() {
  await api.confirmParty(id);
  load();
}
async function cancel() {
  if (!(await ask(t('取消这桌？'), t('已付款的人会全额原路退款，取消后不能恢复。')))) return;
  await api.cancelParty(id);
  load();
}
</script>

<style lang="scss" scoped>
@import '@/styles/form.scss';
.page { min-height: 100vh; display: flex; flex-direction: column; color: $ink; }
.head { display: flex; flex-direction: column; padding: 12rpx 40rpx 36rpx; }
.title { font-size: 76rpx; line-height: 1.1; letter-spacing: -2rpx; }
.when { margin-top: 12rpx; font-size: 30rpx; font-weight: 700; }
.sheet { flex: 1; margin-top: 48rpx; padding: 28rpx 24rpx calc(60rpx + env(safe-area-inset-bottom)); border-radius: 52rpx 52rpx 0 0; background: $paper; }
.even { position: relative; overflow: hidden; border-radius: 44rpx; background: $white; }
.fill { position: absolute; left: 0; top: 0; bottom: 0; background: $lime; transition: width .5s; }
.even-in { position: relative; display: flex; flex-direction: column; padding: 32rpx 36rpx; }
.even-h { font-size: 52rpx; line-height: 1.15; }
.even-p { margin-top: 8rpx; font-size: 28rpx; font-weight: 600; }
.tools { display: flex; margin-top: 24rpx; }
.tool { flex: 1; margin: 0; height: 104rpx; line-height: 104rpx; font-size: 38rpx; & + & { margin-left: 16rpx; } }
.pale { background: $white; color: $ink; }
.offline { display: flex; align-items: center; margin-top: 24rpx; padding: 26rpx 28rpx 26rpx 34rpx; border-radius: 44rpx; background: $white; }
.offline .off-l { margin-left: 0; }
.step { flex: none; display: flex; align-items: center; }
.op { width: 76rpx; height: 76rpx; line-height: 72rpx; border-radius: 50%; background: $ink; color: $white; text-align: center; font-size: 44rpx; &:active { transform: scale(.9); } &.off { opacity: .2; } }
.n { min-width: 84rpx; text-align: center; font-size: 56rpx; line-height: 1; }
.pick { margin-top: 24rpx; padding: 34rpx; border-radius: 44rpx; background: $white; }
.pick-h { font-size: 46rpx; line-height: 1.2; }
.pick-r { display: flex; margin-top: 22rpx; }
.code { flex: 1; min-width: 0; background: $paper; }
.go { flex: none; margin: 0 0 0 16rpx; height: 108rpx; line-height: 108rpx; padding: 0 48rpx; font-size: 38rpx; }
.scan { padding: 28rpx 0 0; text-align: center; font-size: 30rpx; font-weight: 800; }
.sec { display: block; padding: 44rpx 14rpx 16rpx; font-size: 46rpx; }
.who { display: flex; align-items: center; padding: 14rpx; }
.col { flex: 1; min-width: 0; display: flex; flex-direction: column; margin-left: 24rpx; }
.strong { font-size: 32rpx; font-weight: 800; }
.soft { font-size: 26rpx; font-weight: 500; opacity: .6; }
.sheet > .soft { padding: 0 14rpx; }
.pill { padding: 10rpx 26rpx; border-radius: 999rpx; background: $white; font-size: 26rpx; font-weight: 700; &.wait { background: $yellow; } }
.acts { margin-top: 44rpx; }
.act { height: 112rpx; line-height: 112rpx; font-size: 40rpx; }
.quit { padding: 34rpx; text-align: center; font-size: 30rpx; font-weight: 700; opacity: .6; }
</style>
