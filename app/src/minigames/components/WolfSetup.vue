<template>
  <view class="setup" :class="{ pro: c.pro }">
    <view v-if="unfinished" class="resume" hover-class="mg-btn-hover" @click="$emit('resume')">
      <image class="resume-i" src="/static/art/moon.svg" mode="aspectFit" />
      <text class="resume-t">{{ t('上次那局还没打完') }}</text><text class="pop resume-b">{{ t('接着打') }}</text>
    </view>

    <view v-if="!c.pro" class="crowd" :class="{ many: c.count > 8 }">
      <image v-for="i in c.count" :key="i" class="crowd-i" :src="mateSrc(i - 1)" mode="aspectFit" />
    </view>
    <view class="mg-stepper">
      <view class="mg-round" @click="setCount(-1)">−</view>
      <text class="mg-stepper-val">{{ t('{n} 人', { n: c.count }) }}</text>
      <view class="mg-round" @click="setCount(1)">+</view>
    </view>
    <view class="mg-seg who">
      <text v-for="j in [false, true]" :key="String(j)" class="mg-seg-item" :class="{ on: c.judge === j }" @click="setJudge(j)">{{ t(j ? '有人当法官' : '手机当法官') }}</text>
    </view>
    <text class="mg-hint">{{ t(c.judge ? '另找一个人不上场，照着手机念就行。' : '天黑后手机传一圈，每人点一下就行。') }}</text>

    <view class="deck">
      <view v-for="r in lineup" :key="r.role" class="chip"><image class="chip-i" :src="`/static/art/role-${r.role}.svg`" mode="aspectFit" /><text>{{ ROLES[r.role].name }}{{ r.n > 1 ? ` ×${r.n}` : '' }}</text></view>
    </view>
    <text v-if="problem" class="problem">{{ t(problem) }}</text>

    <view class="toggle" @click="setPro">
      <view class="toggle-l"><text class="pop toggle-t">{{ t('专业模式') }}</text><text class="toggle-n">{{ t('身份、警长、遗言、时间，都自己定') }}</text></view>
      <view class="switch" :class="{ on: c.pro }"><view class="knob" /></view>
    </view>

    <template v-if="c.pro">
      <view class="block card">
        <text class="pop h">{{ t('身份') }}</text>
        <view v-if="presets.length" class="opts"><text v-for="p in presets" :key="p.name" class="opt" :class="{ on: isPreset(p) }" @click="setBoard(p)">{{ p.name }}</text></view>
        <view class="line">
          <image class="line-i" src="/static/art/role-wolf.svg" mode="aspectFit" /><text class="line-t">{{ ROLES.wolf.name }}</text>
          <view class="mini" @click="setWolves(-1)">−</view><text class="pop num">{{ c.board.wolves }}</text><view class="mini" @click="setWolves(1)">+</view>
        </view>
        <view class="line">
          <image class="line-i" src="/static/art/role-villager.svg" mode="aspectFit" /><text class="line-t">{{ ROLES.villager.name }}</text>
          <text class="pop num" :class="{ bad: town < 1 }">{{ Math.max(town, 0) }}</text><text class="line-n">{{ t('剩下的都是平民') }}</text>
        </view>
        <view class="picks">
          <view v-for="r in [...WOLF_KINGS, ...GODS]" :key="r" class="role" :class="{ on: c.board.roles.includes(r), no: r === 'witch' && !c.judge }" @click="toggleRole(r)">
            <image class="role-i" :src="`/static/art/role-${r}.svg`" mode="aspectFit" /><text class="role-t">{{ ROLES[r].name }}</text>
          </view>
        </view>
        <text v-if="!c.judge" class="note">{{ t('女巫要先知道谁倒下，得有人当法官才能玩。') }}</text>
      </view>

      <view v-for="o in options" :key="o.key" class="block card">
        <view class="row"><text class="pop h">{{ o.name }}</text></view>
        <view class="opts"><text v-for="x in o.options" :key="x.label" class="opt" :class="{ on: rule(o.key) === x.value }" @click="setRule(o.key, x.value)">{{ x.label }}</text></view>
        <text class="note">{{ o.options.find((x) => x.value === rule(o.key))?.note }}</text>
      </view>

      <view class="block card">
        <text class="pop h">{{ t('每人发言') }}</text>
        <view class="opts"><text v-for="s in SECS" :key="s" class="opt" :class="{ on: c.secs === s }" @click="set({ secs: s })">{{ s ? t('{n} 秒', { n: s }) : t('不限时') }}</text></view>
      </view>
      <view class="reset" @click="reset"><text>{{ t('恢复推荐设置') }}</text></view>
    </template>
  </view>
</template>

<script setup lang="ts">
// 狼人杀开局。新手只看到人数和谁当法官；专业模式打开，板子和每一条规则都能改。
import { computed } from 'vue';
import { t } from '@/utils/i18n';
import { mateSrc } from '@/utils/mates';
import { GODS, WOLF_KINGS, WOLF_MAX, WOLF_MIN, boardProblem, villagers, wolfBoard, wolfRules } from '../core/index.js';
import { content } from '../content-pick.js';
import { tap } from '../fx';
import type { WolfConfig, WolfRole } from '../wolf-state';

const props = defineProps<{ modelValue: WolfConfig; unfinished: boolean }>();
const emit = defineEmits<{ 'update:modelValue': [c: WolfConfig]; resume: [] }>();
const c = computed(() => props.modelValue);

const SECS = [30, 60, 90, 120, 0];
interface Option { key: string; name: string; needs: string[][]; options: { value: unknown; label: string; note: string }[] }
const { WOLF_ROLES: ROLES, WOLF_PRESETS } = content();
const WOLF_OPTIONS = content().WOLF_OPTIONS as Option[];
const PROBLEMS = { witch: '手机当法官的时候不能有女巫。', nowolf: '至少要有一只狼。', wolves: '狼太多了，要比好人少。', villagers: '身份太多了，至少留一个平民。' };

const set = (more: Partial<WolfConfig>) => {
  emit('update:modelValue', { ...c.value, ...more });
  tap();
};
const recommended = (count: number, judge: boolean) => ({ count, judge, board: wolfBoard(count, judge), rules: { ...c.value.rules, side: wolfRules(count).side } });

const town = computed(() => villagers(c.value.count, c.value.board));
const problem = computed(() => {
  const p = boardProblem(c.value.count, c.value.board, c.value.judge);
  return p && PROBLEMS[p];
});
const lineup = computed(() => [
  { role: 'wolf' as WolfRole, n: c.value.board.wolves },
  ...[...WOLF_KINGS, ...GODS].filter((r) => c.value.board.roles.includes(r as WolfRole)).map((r) => ({ role: r as WolfRole, n: 1 })),
  { role: 'villager' as WolfRole, n: town.value },
].filter((x) => x.n > 0));
const presets = computed(() => WOLF_PRESETS.filter((p) => p.count === c.value.count && !boardProblem(p.count, p as WolfConfig['board'], c.value.judge)));
const options = computed(() => WOLF_OPTIONS.filter((o) => o.needs.every((any) => any.some((r) => c.value.board.roles.includes(r as WolfRole)))));
const isPreset = (p: { wolves: number; roles: string[] }) => p.wolves === c.value.board.wolves && p.roles.length === c.value.board.roles.length && p.roles.every((r) => c.value.board.roles.includes(r as WolfRole));

const setCount = (by: number) => {
  const count = Math.min(WOLF_MAX, Math.max(WOLF_MIN, c.value.count + by));
  if (count !== c.value.count) set(recommended(count, c.value.judge));
};
const setJudge = (judge: boolean) => judge !== c.value.judge && set(recommended(c.value.count, judge));
/** 关掉专业模式就回到推荐设置，新手看到什么就是什么 */
const setPro = () => (c.value.pro ? set({ ...recommended(c.value.count, c.value.judge), rules: wolfRules(c.value.count), secs: 60, pro: false }) : set({ pro: true }));
const reset = () => set({ ...recommended(c.value.count, c.value.judge), rules: wolfRules(c.value.count), secs: 60 });
const setBoard = (p: { wolves: number; roles: string[] }) => set({ board: { wolves: p.wolves, roles: [...p.roles] as WolfRole[] } });
const setWolves = (by: number) => set({ board: { ...c.value.board, wolves: Math.min(5, Math.max(0, c.value.board.wolves + by)) } });
const rule = (key: string) => (c.value.rules as unknown as Record<string, unknown>)[key];
const setRule = (key: string, value: unknown) => set({ rules: { ...c.value.rules, [key]: value } });
function toggleRole(r: string) {
  if (r === 'witch' && !c.value.judge) return;
  const { roles } = c.value.board;
  set({ board: { ...c.value.board, roles: roles.includes(r as WolfRole) ? roles.filter((x) => x !== r) : [...roles, r as WolfRole] } });
}
</script>

<style lang="scss" scoped>
.setup { width: 690rpx; display: flex; flex-direction: column; align-items: center; }
.resume { width: 100%; box-sizing: border-box; display: flex; align-items: center; margin-bottom: 20rpx; padding: 14rpx 32rpx 14rpx 20rpx; border-radius: 44rpx; background: #111114; color: #fff; }
.resume-i { width: 64rpx; height: 64rpx; margin-right: 18rpx; }
.resume-t { font-size: 28rpx; }
.resume-b { margin-left: auto; font-size: 34rpx; color: #ffd400; }
.crowd { display: flex; flex-wrap: wrap; justify-content: center; width: 640rpx; margin-bottom: 26rpx; }
.crowd-i { width: 150rpx; height: 150rpx; margin: 0 -6rpx -18rpx; animation: mg-pop .35s cubic-bezier(.2, 1.7, .4, 1); }
.many .crowd-i { width: 124rpx; height: 124rpx; }
.mg-round { &:active { transform: scale(.92); } }
.who { margin: 22rpx 0 14rpx; }
.deck { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 20rpx; }
.chip { display: flex; align-items: center; height: 60rpx; margin: 5rpx; padding: 0 20rpx 0 8rpx; border-radius: 30rpx; background: #fff; color: #111114; font-size: 26rpx; font-weight: 700; }
.chip-i { width: 46rpx; height: 46rpx; margin-right: 8rpx; }
.problem { margin-top: 14rpx; padding: 10rpx 28rpx; border-radius: 30rpx; background: #111114; color: #fff; font-size: 28rpx; }
.toggle { width: 100%; box-sizing: border-box; display: flex; align-items: center; margin-top: 24rpx; padding: 20rpx 28rpx 20rpx 36rpx; border-radius: 48rpx; background: rgba(17, 17, 20, .1); text-align: left; }
.toggle-l { flex: 1; display: flex; flex-direction: column; }
.toggle-t { font-size: 38rpx; line-height: 1.2; }
.toggle-n { margin-top: 4rpx; font-size: 25rpx; }
.switch { flex: none; width: 116rpx; height: 68rpx; box-sizing: border-box; padding: 8rpx; border-radius: 34rpx; background: rgba(17, 17, 20, .25); transition: background .2s; }
.knob { width: 52rpx; height: 52rpx; border-radius: 50%; background: #fff; transition: transform .22s cubic-bezier(.2, 1.4, .4, 1); }
.switch.on { background: #111114; .knob { transform: translateX(48rpx); background: #ffd400; } }
.card { width: 100%; box-sizing: border-box; margin-top: 18rpx; padding: 30rpx 34rpx; text-align: left; display: flex; flex-direction: column; }
.h { font-size: 38rpx; line-height: 1.2; }
.opts { display: flex; flex-wrap: wrap; margin: 18rpx -6rpx 0; }
.opt { margin: 0 6rpx 12rpx; padding: 14rpx 28rpx; border-radius: 999rpx; background: #eef0f4; font-size: 28rpx; font-weight: 700; &.on { background: #111114; color: #fff; } }
.note { margin-top: 4rpx; color: #6b6b76; font-size: 26rpx; font-weight: 500; line-height: 1.5; }
.line { display: flex; align-items: center; margin-top: 14rpx; }
.line-i { width: 68rpx; height: 68rpx; margin-right: 18rpx; }
.line-t { flex: 1; font-size: 32rpx; }
.line-n { font-size: 26rpx; font-weight: 500; color: #6b6b76; }
.num { min-width: 72rpx; font-size: 46rpx; text-align: center; &.bad { color: #ff4b2b; } }
.mini { width: 68rpx; height: 68rpx; border-radius: 50%; background: #eef0f4; display: flex; align-items: center; justify-content: center; font-size: 38rpx; font-weight: 900; }
.picks { display: flex; flex-wrap: wrap; margin: 20rpx -8rpx 0; }
.role { width: 139rpx; height: 158rpx; margin: 0 8rpx 14rpx; box-sizing: border-box; padding-top: 14rpx; border-radius: 34rpx; background: #eef0f4; display: flex; flex-direction: column; align-items: center; .role-i { opacity: .45; } &.on { background: #111114; color: #fff; .role-i { opacity: 1; } } &.no { opacity: .35; } }
.role-i { width: 90rpx; height: 90rpx; }
.role-t { margin-top: 6rpx; font-size: 24rpx; font-weight: 700; white-space: nowrap; }
.reset { padding: 30rpx 0 10rpx; font-size: 28rpx; text-decoration: underline; text-underline-offset: 6rpx; }
</style>

<style lang="scss">
@import '../poster.scss';
</style>
