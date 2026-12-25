<template>
  <GameShell id="wolf" ref="shell" fixed :hue="night ? 'cyan' : 'amber'">
    <!-- 开局 -->
    <WolfSetup v-if="!g" :model-value="config" :unfinished="!!unfinished" @update:model-value="setConfig" @resume="resume" />

    <!-- 传手机 -->
    <template v-else-if="view === 'pass'">
      <text class="mg-label">{{ t(g.phase === 'deal' ? '把手机给' : '大家低头，把手机给') }}</text>
      <image :key="seat" class="who" :src="mateSrc(seat)" mode="aspectFit" />
      <text class="pop huge">{{ no(seat) }}</text>
      <text class="mg-hint">{{ t(mateAt(seat).name) }} · {{ t('确认没人偷看再往下点') }}</text>
    </template>

    <!-- 身份牌 -->
    <view v-else-if="view === 'card'" :key="`card${seat}`" class="paper">
      <text class="mg-label">{{ t('{n} 号的身份', { n: seat + 1 }) }}</text>
      <image class="paper-i" :src="`/static/art/role-${mine.role}.svg`" mode="aspectFit" />
      <text class="pop paper-n">{{ roles[mine.role].name }}</text>
      <text class="paper-j">{{ roles[mine.role].job }}</text>
      <text class="paper-t">{{ roles[mine.role].tip }}</text>
      <text v-if="isWolf(mine.role) && mates.length" class="paper-m">{{ t('你的同伴：{a}', { a: list(mates) }) }}</text>
    </view>

    <!-- 手机当法官：每个人夜里都看到同一个样子的页面 -->
    <template v-else-if="view === 'act'">
      <view class="me"><image class="me-i" :src="`/static/art/role-${mine.role}.svg`" mode="aspectFit" /><view class="me-c"><text class="pop me-n">{{ roles[mine.role].name }}</text><text class="me-j">{{ roles[mine.role].job }}</text></view></view>
      <text class="pop ask">{{ t(HANDS_ASK[kind(mine.role)]) }}</text>
      <SeatGrid :players="g.players" :picked="picks" :can="canTap" :marks="packMarks" @pick="pickOne" />
    </template>
    <view v-else-if="view === 'result'" class="paper">
      <image class="paper-i" :src="resultArt" mode="aspectFit" />
      <text class="pop result">{{ resultText }}</text>
      <text class="paper-t">{{ resultNote }}</text>
    </view>
    <template v-else-if="view === 'end'">
      <image class="who" src="/static/art/moon.svg" mode="aspectFit" />
      <text class="pop line">{{ t('都选完了') }}</text>
      <text class="mg-hint">{{ t('把手机放到桌子中间，大家抬头。') }}</text>
    </template>

    <!-- 有人当法官：照着念 -->
    <template v-else-if="view === 'judge'">
      <image class="who" src="/static/art/mate-boss.svg" mode="aspectFit" />
      <text class="pop line">{{ t('把手机给法官') }}</text>
      <text class="mg-hint">{{ t('接下来只有法官能看手机。大字照着念就行。') }}</text>
    </template>
    <template v-else-if="view === 'dusk' || view === 'wake'">
      <image class="who" :src="`/static/art/${view === 'dusk' ? 'moon' : 'sun'}.svg`" mode="aspectFit" />
      <text class="mg-label">{{ t(view === 'dusk' ? '第 {n} 夜，念出来' : '念出来', { n: g.n }) }}</text>
      <text class="pop line" :class="{ say: view === 'dusk' }">{{ script[view] }}</text>
    </template>
    <template v-else-if="view === 'ask' && turn">
      <view class="read"><image class="read-i" :src="`/static/art/role-${turn.role}.svg`" mode="aspectFit" /><text class="pop read-t say">{{ line.ask }}</text></view>
      <text class="mg-hint tight">{{ askNote }}</text>
      <view v-if="turn.role === 'witch' && turn.seat !== null" class="save">
        <text class="save-t">{{ victimText }}</text>
        <text v-if="canSave(g)" class="pop save-b" :class="{ on: save }" @click="toggleSave">{{ t(save ? '救了' : '用解药') }}</text>
      </view>
      <SeatGrid :players="g.players" :picked="picks" :can="canTap" :marks="judgeMarks" :sheriff="g.sheriff" @pick="pickOne" />
      <text class="pop sign" :class="{ show: checkText }">{{ checkText || ' ' }}</text>
    </template>

    <!-- 白天 -->
    <template v-else-if="view === 'sheriff'">
      <image class="small" src="/static/art/badge.svg" mode="aspectFit" />
      <text class="pop ask">{{ t('先选警长') }}</text>
      <text class="mg-hint tight">{{ t('想当的举手，每人说几句，其他人投票。点选出来的那位。') }}</text>
      <SeatGrid :players="g.players" :picked="picks" :can="alive" @pick="pickOne" />
    </template>
    <template v-else-if="view === 'dawn'">
      <view v-if="g.deaths.length" class="fallen"><view v-for="i in g.deaths" :key="i" class="fallen-c"><image class="fallen-i" :src="g.rules.open ? `/static/art/role-${g.players[i].role}.svg` : mateSrc(i)" mode="aspectFit" /></view></view>
      <image v-else class="who" src="/static/art/sun.svg" mode="aspectFit" />
      <text class="mg-label">{{ t('第 {n} 天，天亮了', { n: g.n }) }}</text>
      <text class="pop line">{{ g.deaths.length ? t('昨晚倒下的是 {a}', { a: list(g.deaths) }) : t('昨晚是平安夜') }}</text>
      <text class="mg-hint">{{ g.deaths.length ? (g.rules.open ? g.deaths.map((i) => t('{a}是{r}', { a: no(i), r: roles[g!.players[i].role].name })).join(' ') : t('身份先保密，结束再揭晓。')) : t('没有人倒下。') }}</text>
    </template>
    <template v-else-if="view === 'shoot' || view === 'badge'">
      <image class="small" :src="`/static/art/${view === 'badge' ? 'badge' : `role-${g.players[g.queue[0].seat].role}`}.svg`" mode="aspectFit" />
      <text class="pop ask">{{ view === 'badge' ? t('{a}的警徽给谁？', { a: no(g.queue[0].seat) }) : t('{a}是{r}，带走谁？', { a: no(g.queue[0].seat), r: roles[g.players[g.queue[0].seat].role].name }) }}</text>
      <SeatGrid :players="g.players" :picked="picks" :can="alive" @pick="pickOne" />
    </template>
    <template v-else-if="view === 'speech' || view === 'words'">
      <text class="mg-label">{{ view === 'words' ? t('最后说几句') : t(g.pk ? '平票，再说一轮' : '第 {n} 天，轮到', { n: g.n }) }}</text>
      <image :key="speaker" class="who" :src="mateSrc(speaker)" mode="aspectFit" />
      <text class="pop huge">{{ no(speaker) }}</text>
      <view v-if="secs" class="clock" :class="{ low: left <= 10, still: !running }" @click="toggleClock"><view class="clock-f" :style="{ width: `${(left / secs) * 100}%` }" /><text class="pop clock-t">{{ left > 0 ? (running ? clockText : `${clockText} · ${t('暂停')}`) : t('时间到') }}</text></view>
      <view class="aside">
        <text v-if="view === 'speech' && nextUp !== null" class="aside-t">{{ t('下一位是 {a}', { a: no(nextUp) }) }}</text>
        <text v-if="view === 'speech' && g.cursor === 0 && !g.pk" class="aside-b" @click="turnRound">{{ t('换个方向') }}</text>
        <text class="aside-b" @click="sheet = 'talk'">{{ t('不知道说什么？') }}</text>
      </view>
    </template>
    <template v-else-if="view === 'vote'">
      <text class="pop ask big">{{ t('三二一，一起指') }}</text>
      <text class="mg-hint tight">{{ voteNote }}</text>
      <SeatGrid :players="g.players" :picked="picks" :can="canPoint" :marks="voteMarks" :sheriff="g.sheriff" @pick="pickMany" />
    </template>

    <!-- 收局 -->
    <view v-else-if="view === 'over'" class="over">
      <text class="pop ask big">{{ t(g.winner === 'good' ? '好人赢' : '狼人赢') }}</text>
      <SeatGrid :players="g.players" open :can="() => false" :sheriff="null" />
      <view v-if="best" class="best"><image class="best-i" :src="mateSrc(best.seat)" mode="aspectFit" /><text>{{ t('直觉最准：{a}，夜里猜中 {h} 次狼人', { a: no(best.seat), h: best.hits }) }}</text></view>
      <view v-for="d in recap" :key="d.title" class="block day">
        <text class="pop day-t">{{ d.title }}</text>
        <view v-for="(r, i) in d.rows" :key="i" class="day-r"><image class="day-i" :src="`/static/art/${r.art}.svg`" mode="aspectFit" /><text>{{ r.text }}</text></view>
      </view>
    </view>

    <template #dock>
      <view v-if="menuable" class="mg-btn dots" hover-class="mg-btn-hover" @click="sheet = 'menu'"><view class="dot" /><view class="dot" /><view class="dot" /></view>
      <view v-if="other" class="mg-btn" hover-class="mg-btn-hover" @click="other.go">{{ other.text }}</view>
      <view class="mg-btn main" :class="{ off: !main.ok }" hover-class="mg-btn-hover" @click="main.ok && main.go()">{{ main.text }}</view>
    </template>

    <template #after>
      <view v-if="sheet && g" class="mg-mask" @click="closeSheet">
        <view class="mg-sheet" @click.stop>
          <view class="mg-sheet-title">{{ t(SHEETS[sheet]) }}</view>
          <template v-if="sheet === 'menu'">
            <view v-for="m in menu" :key="m.text" class="item" hover-class="item-on" @click="m.go"><image class="item-i" :src="`/static/art/${m.art}.svg`" mode="aspectFit" /><view class="item-c"><text class="pop item-t">{{ m.text }}</text><text class="item-n">{{ m.note }}</text></view></view>
          </template>
          <template v-else-if="sheet === 'talk'"><view v-for="(s, i) in words.WOLF_TALK" :key="i" class="mg-rule"><text class="mg-rule-no">{{ i + 1 }}</text><text>{{ s }}</text></view></template>
          <scroll-view v-else-if="sheet === 'terms'" scroll-y class="terms"><view v-for="w in words.WOLF_WORDS" :key="w.word" class="term"><text class="pop term-w">{{ w.word }}</text><text class="term-m">{{ w.mean }}</text></view></scroll-view>
          <SeatGrid v-else-if="sheet === 'cards'" tray :players="g.players" open :can="() => false" />
          <template v-else>
            <text class="sheet-n">{{ t(sheet === 'boom' ? (g.judge ? '谁自爆？自爆后马上天黑。' : '只有狼人自己能点。自爆后马上天黑。') : '点对手。对手是狼人，对手出局，马上天黑；不是，骑士出局。') }}</text>
            <SeatGrid tray :players="g.players" :picked="picks" :can="canFace" @pick="pickOne" />
          </template>
          <view class="mg-dock sheet-d">
            <view v-if="sheet === 'boom' || sheet === 'duel'" class="mg-btn main" :class="{ off: !picks.length }" @click="act">{{ t(sheet === 'boom' ? '自爆' : '决斗') }}</view>
            <view v-else class="mg-btn main" @click="closeSheet">{{ t(sheet === 'menu' ? '回到牌局' : '知道了') }}</view>
          </view>
        </view>
      </view>
    </template>
  </GameShell>
</template>

<script setup lang="ts">
// 狼人杀。规则全在 core/werewolf.js，这里只管：现在给谁看、看哪一屏、点了什么。
import { computed, onUnmounted, ref, watch } from 'vue';
import { ask, t } from '@/utils/i18n';
import { mateAt, mateSrc } from '@/utils/mates';
import GameShell from './components/GameShell.vue';
import SeatGrid from './components/SeatGrid.vue';
import WolfSetup from './components/WolfSetup.vue';
import {
  aliveSeats, boom, canPick, canSave, duel, electSheriff, endNight, exile, isWolf, nightAct, nightSteps, nightfall, passBadge,
  proceed, seatsOf, sharpest, shoot, speakOrder, tie, toVote, votable, voters, wolfDeal, wolfRules, wordsDone,
} from './core/index.js';
import { content } from './content-pick.js';
import { tap, thud, type ShellRef } from './fx';
import { loadConfig, loadGame, saveConfig, saveGame, type WolfConfig, type WolfGame, type WolfRole, type WolfStep } from './wolf-state';

type Hand = 'wolf' | 'seer' | 'guard' | 'other';
type Sheet = 'menu' | 'talk' | 'terms' | 'cards' | 'boom' | 'duel';
const HANDS_ASK: Record<Hand, string> = { wolf: '今晚选谁出局？', seer: '今晚查谁？', guard: '今晚守谁？', other: '你最怀疑谁？' };
const SHEETS: Record<Sheet, string> = { menu: '这局', talk: '可以这么说', terms: '他们在说什么', cards: '所有人的身份', boom: '狼人自爆', duel: '骑士决斗' };

const words = content();
const roles = words.WOLF_ROLES;
const script = words.WOLF_SCRIPT;
const shell = ref<ShellRef>();
const config = ref<WolfConfig>(loadConfig());
const g = ref<WolfGame | null>(null);
const step = ref<WolfStep>('pass');
const seat = ref(0);
const secs = ref(60);
const picks = ref<number[]>([]);
const save = ref(false);
const sheet = ref<Sheet | null>(null);
const unfinished = ref(loadGame());
/** 走过的路，用来撤回。手机当法官时夜里不留，撤回会看到别人的牌 */
const past = ref<{ g: WolfGame; step: WolfStep; seat: number }[]>([]);

const no = (i: number) => t('{n} 号', { n: i + 1 });
const list = (seats: number[]) => seats.map(no).join(t('、'));
const alive = (i: number) => !!g.value?.players[i].alive;
const kind = (r: WolfRole): Hand => (isWolf(r) ? 'wolf' : r === 'seer' || r === 'guard' ? r : 'other');

// ---------------------------------------------------------------- 现在是哪一屏
const view = computed(() => {
  if (!g.value) return 'setup';
  const { phase } = g.value;
  if (phase === 'deal') return seat.value < g.value.players.length ? step.value : 'judge';
  return phase === 'night' ? step.value : phase;
});
const night = computed(() => !!g.value && (g.value.phase === 'night' || g.value.phase === 'deal') && view.value !== 'wake');
const turn = computed(() => (g.value?.phase === 'night' ? nightSteps(g.value)[g.value.cursor] : undefined));
const mine = computed(() => g.value!.players[seat.value]);
const mates = computed(() => (g.value ? seatsOf(g.value, 'wolf').filter((i) => i !== seat.value) : []));

// ---------------------------------------------------------------- 往下走
function go(next: WolfGame, keep = true) {
  const old = g.value;
  if (old && keep) past.value = [...past.value.slice(-40), { g: old, step: step.value, seat: seat.value }];
  picks.value = [];
  save.value = false;
  g.value = next;
  if (next.phase === 'night' && (old?.phase !== 'night' || old.n !== next.n)) enterNight();
  if (!next.judge && next.phase === 'night') past.value = [];
}
function enterNight() {
  step.value = g.value!.judge ? 'dusk' : 'pass';
  if (!g.value!.judge) seat.value = nightSteps(g.value!)[0].seat!;
}
function start() {
  const { count, judge, board, rules } = config.value;
  past.value = [];
  seat.value = 0;
  step.value = 'pass';
  secs.value = config.value.secs;
  unfinished.value = null;
  go(wolfDeal({ count, judge, board, rules }), false);
  tap();
}
function resume() {
  const s = unfinished.value!;
  secs.value = s.secs;
  seat.value = s.seat;
  step.value = s.step;
  g.value = s.g;
  // 手机可能已经换了人拿，牌面不能直接摊开
  if (s.step === 'card' || s.step === 'act') step.value = 'pass';
  if (s.step === 'result') nextHand();
  unfinished.value = null;
  if (s.g.phase === 'flip' || s.g.phase === 'peace') go(proceed(s.g));
}
function setConfig(c: WolfConfig) {
  config.value = c;
  saveConfig(c);
}
function setStep(s: WolfStep) {
  step.value = s;
  tap();
}
function dealNext() {
  seat.value++;
  setStep('pass');
}
/** 手机当法官：记下这一位点的，再给他看结果 */
function handDone(target: number | null) {
  go(nightAct(g.value!, { target }));
  setStep('result');
}
function nextHand() {
  const s = turn.value;
  if (s) seat.value = s.seat!;
  setStep(s ? 'pass' : 'end');
}
/** 有人当法官：这个身份的动作记完，叫下一个 */
function askDone() {
  const target = picks.value[0] ?? null;
  const s = turn.value!;
  go(nightAct(g.value!, s.seat === null ? {} : s.role === 'witch' ? { save: save.value, poison: target } : { target }));
  setStep(turn.value ? 'ask' : 'wake');
}
/** 报一件大家都要知道的事，点一下再继续。要是这一下分出了胜负，直接报结果。 */
function announce(next: WolfGame, title: string, art: string, lines: string[] = [], onClose?: () => void) {
  go(next);
  thud();
  if (next.phase === 'over') finish([title, ...lines]);
  else shell.value?.flash({ title, art, lines, hue: 'coral', midway: true, onClose });
}
function finish(lines: string[] = []) {
  const good = g.value!.winner === 'good';
  shell.value?.flash({
    title: t(good ? '好人赢' : '狼人赢'), hue: good ? 'cyan' : 'coral', art: good ? 'role-villager' : 'role-wolf',
    lines: [...lines, t('狼人是 {a}', { a: list(seatsOf(g.value!, 'wolf')) }), t('输的那边喝一口')],
    stats: { players: g.value!.players.length, winner: g.value!.winner, nights: g.value!.n },
  });
}
/** 天亮：夜里就分出胜负的话直接收局 */
function sunrise(next: WolfGame) {
  go(next);
  thud();
  if (next.phase === 'over') finish([t(next.deaths.length ? '昨晚倒下的是 {a}' : '昨晚是平安夜', { a: list(next.deaths) })]);
}
const advance = (next: WolfGame) => {
  go(next);
  if (next.phase === 'over') finish();
};
const wasRole = (i: number) => (g.value!.rules.open ? [t('{a}是{r}', { a: no(i), r: roles[g.value!.players[i].role].name })] : []);
function vote() {
  const now = g.value!;
  if (picks.value.length === 1) {
    const i = picks.value[0];
    const next = exile(now, i);
    if (next.phase === 'flip') announce(next, t('翻牌了'), 'role-idiot', [t('{a}是{r}', { a: no(i), r: roles.idiot.name }), t('留在场上，但是没有票了')], () => advance(proceed(g.value!)));
    else announce(next, t('{a}出局', { a: no(i) }), `mate-${mateAt(i).key}`, wasRole(i));
    return;
  }
  const next = tie(now, picks.value);
  if (next.phase === 'peace') announce(next, t('没人出局'), 'moon', [t('直接天黑')], () => advance(proceed(g.value!)));
  else go(next);
}
function takeShot(target: number | null) {
  const next = shoot(g.value!, target);
  if (target === null) advance(next);
  else announce(next, t('{a}被带走', { a: no(target) }), `mate-${mateAt(target).key}`, wasRole(target));
}
/** 自爆或决斗 */
function act() {
  const target = picks.value[0];
  if (target === undefined) return;
  const isBoom = sheet.value === 'boom';
  const next = isBoom ? boom(g.value!, target) : duel(g.value!, target);
  if (!next) return void uni.showToast({ title: t(isBoom ? '他不是狼人，不能自爆' : '现在不能决斗'), icon: 'none' });
  sheet.value = null;
  if (isBoom) return announce(next, t('{a}自爆', { a: no(target) }), `role-${g.value!.players[target].role}`, [t('发言停下，马上天黑')]);
  const hit = isWolf(g.value!.players[target].role);
  announce(next, t(hit ? '找对了' : '找错了'), 'role-knight', [t(hit ? '{a}是狼人，出局' : '{a}不是狼人，骑士出局', { a: no(target) })]);
}

// ---------------------------------------------------------------- 点人
const pickOne = (i: number) => {
  picks.value = picks.value[0] === i ? [] : [i];
  // 默认一晚一瓶药，选了毒药就把解药放回去
  if (picks.value.length && save.value && !g.value!.rules.twoPotions) save.value = false;
  tap();
};
const pickMany = (i: number) => {
  picks.value = picks.value.includes(i) ? picks.value.filter((x) => x !== i) : [...picks.value, i];
  tap();
};
const toggleSave = () => {
  save.value = !save.value;
  if (save.value && !g.value!.rules.twoPotions) picks.value = [];
  tap();
};
function canTap(i: number) {
  const now = g.value!;
  if (!now.judge) return canPick(now, kind(mine.value.role) === 'wolf' ? 'wolf' : mine.value.role, seat.value, i);
  const s = turn.value!;
  return s.seat !== null && canPick(now, s.role, s.seat, i) && (s.role !== 'witch' || now.potions.poison);
}
const canPoint = (i: number) => votable(g.value!).includes(i);
const canFace = (i: number) => alive(i) && !(sheet.value === 'duel' && i === knight.value);

// ---------------------------------------------------------------- 各屏上的字
/** 狼人互相看得到：谁是同伴，同伴点了谁 */
const packMarks = computed(() => {
  const m: Record<number, string> = {};
  if (!g.value || kind(mine.value.role) !== 'wolf') return m;
  for (const i of mates.value) m[i] = t('同伴');
  for (const x of mates.value.map((i) => g.value!.tonight.picks[i])) if (x !== undefined && x !== null) m[x] = t('同伴选他');
  return m;
});
const resultText = computed(() => {
  const now = g.value!;
  const x = now.tonight.picks[seat.value];
  const k = kind(mine.value.role);
  if (k === 'wolf') return now.tonight.wolf === null ? t('今晚谁都没选') : t('狼人今晚选 {a}', { a: no(now.tonight.wolf) });
  if (x === null || x === undefined) return t('今晚谁都没选');
  if (k === 'seer') return t(isWolf(now.players[x].role) ? '{a}是狼人' : '{a}是好人', { a: no(x) });
  return t(k === 'guard' ? '今晚守着 {a}' : '你怀疑 {a}', { a: no(x) });
});
const resultNote = computed(() => {
  const k = kind(mine.value.role);
  if (k === 'wolf') return t(mates.value.some((i) => alive(i)) ? '同伴选得不一样时，听多数的；一样多，听最后点的。' : '就剩你一只狼了，稳住。');
  if (k === 'seer') return t('记住了，白天要不要说，自己决定。');
  return t(k === 'guard' ? '他今晚被狼人选中也没事。' : '猜中了，收局的时候会夸你。');
});
const resultArt = computed(() => {
  const x = g.value!.tonight.picks[seat.value];
  const target = kind(mine.value.role) === 'wolf' ? g.value!.tonight.wolf : x;
  return target === null || target === undefined ? '/static/art/moon.svg' : mateSrc(target);
});
const line = computed(() => script[turn.value!.role as 'wolf']);
const askNote = computed(() => {
  const s = turn.value!;
  if (s.seat === null) return t('他已经出局了，照样念，停三秒再往下。');
  if (s.role === 'wolf') return t('狼人是 {a}。他们指谁，你点谁。', { a: list(seatsOf(g.value!, 'wolf').filter(alive)) });
  return t(s.role === 'witch' ? '女巫是 {a}。要毒谁，点谁；不毒就不点。' : '他是 {a}。他指谁，你点谁。', { a: no(s.seat) });
});
const victimText = computed(() => {
  const { wolf } = g.value!.tonight;
  if (!g.value!.potions.save) return t('解药用过了，别告诉她谁倒下。');
  if (wolf === null) return t('今晚没人倒下。');
  return canSave(g.value!) ? t('倒下的是 {a}，指给她看。', { a: no(wolf) }) : t('倒下的是她自己，这次不能救。');
});
const judgeMarks = computed(() => {
  const m: Record<number, string> = {};
  const now = g.value!;
  if (turn.value?.role === 'wolf') for (const i of seatsOf(now, 'wolf')) m[i] = roles[now.players[i].role].name;
  if (turn.value?.role === 'guard' && now.guarded !== null && !now.rules.repeatGuard) m[now.guarded] = t('昨晚守过');
  if (turn.value?.role === 'witch' && now.potions.save && now.tonight.wolf !== null) m[now.tonight.wolf] = t('倒下了');
  return m;
});
const checkText = computed(() => {
  if (turn.value?.role !== 'seer' || !picks.value.length) return '';
  return t(isWolf(g.value!.players[picks.value[0]].role) ? '是狼人，大拇指朝下' : '是好人，大拇指朝上');
});
const voteNote = computed(() => {
  const now = g.value!;
  const n = voters(now).length;
  const lead = now.sheriff !== null && voters(now).includes(now.sheriff) ? t('警长的票算一票半。') : '';
  return `${t(now.pk ? '其他 {n} 个人投票，点票多的那位。' : '{n} 个人投票，点票最多的。一样多就都点上。', { n })}${lead ? ` ${lead}` : ''}`;
});
const voteMarks = computed(() => Object.fromEntries(g.value!.players.flatMap((p, i) => (p.flipped && p.alive ? [[i, t('翻过牌')]] : []))));

// ---------------------------------------------------------------- 发言计时
const order = computed(() => (g.value ? speakOrder(g.value) : []));
const speaker = computed(() => (g.value?.phase === 'words' ? g.value.queue[0].seat : (order.value[g.value?.cursor ?? 0] ?? order.value[order.value.length - 1] ?? 0)));
const nextUp = computed(() => order.value[(g.value?.cursor ?? 0) + 1] ?? null);
const left = ref(0);
const running = ref(false);
const clockText = computed(() => `${Math.floor(left.value / 60)}:${String(left.value % 60).padStart(2, '0')}`);
const speaking = computed(() => (g.value && (view.value === 'speech' || view.value === 'words') ? `${view.value}-${g.value.n}-${speaker.value}-${g.value.cursor}-${!!g.value.pk}` : ''));
let timer: ReturnType<typeof setInterval> | undefined;
watch(speaking, (on) => {
  clearInterval(timer);
  running.value = !!on && secs.value > 0;
  left.value = secs.value;
  if (!running.value) return;
  timer = setInterval(() => {
    if (!running.value || left.value <= 0 || sheet.value) return;
    left.value--;
    if (left.value === 10) tap();
    if (left.value === 0) thud();
  }, 1000);
});
const toggleClock = () => (running.value = !running.value);
const turnRound = () => {
  g.value = { ...g.value!, dir: g.value!.dir === 1 ? -1 : 1 };
  tap();
};
const spoken = () => (nextUp.value === null ? go(toVote(g.value!)) : go({ ...g.value!, cursor: g.value!.cursor + 1 }));

// ---------------------------------------------------------------- 底部按钮
const chosen = computed(() => picks.value.length > 0);
const main = computed<{ text: string; ok: boolean; go: () => void }>(() => {
  const now = g.value;
  const b = (text: string, run: () => void, ok = true) => ({ text: t(text), ok, go: run });
  switch (view.value) {
    case 'setup': return b('发牌', start);
    case 'pass': return { ...b('', () => setStep(now!.phase === 'deal' || now!.n === 1 ? 'card' : 'act')), text: t('我是{a}，看一眼', { a: no(seat.value) }) };
    case 'card': return now!.phase === 'deal' ? b(seat.value === now!.players.length - 1 ? '记住了，给法官' : '记住了，传下去', dealNext) : b('记住了', () => setStep('act'));
    case 'act': return b('就选他', () => handDone(picks.value[0]), chosen.value);
    case 'result': return b(turn.value ? '看完了，传下去' : '看完了', nextHand);
    case 'end': return b('天亮了', () => sunrise(endNight(now!)));
    case 'judge': return b('我是法官，开始', () => go(nightfall(now!)));
    case 'dusk': return b('下一步', () => setStep('ask'));
    case 'ask': return { ...b('', askDone), text: line.value.end };
    case 'wake': return b(now!.rules.sheriff && now!.n === 1 ? '先选警长' : '公布昨晚', () => sunrise(endNight(now!)));
    case 'sheriff': return b('就是他', () => sunrise(electSheriff(now!, picks.value[0])), chosen.value);
    case 'dawn': return b('继续', () => advance(proceed(now!)));
    case 'shoot': return b('带走他', () => takeShot(picks.value[0]), chosen.value);
    case 'badge': return b('给他', () => advance(passBadge(now!, picks.value[0])), chosen.value);
    case 'words': return b('说完了', () => advance(wordsDone(now!)));
    case 'speech': return b(nextUp.value === null ? '说完了，投票' : '说完了，下一位', spoken);
    case 'vote': return b(!chosen.value ? '没人出局' : picks.value.length === 1 ? '就他出局' : now!.pk || !now!.rules.pk ? '平票，没人出局' : '平票，再说一轮', vote);
    case 'over': return b('原班人马再来', start);
    default: return b('继续', () => advance(proceed(now!)));
  }
});
const other = computed<{ text: string; go: () => void } | null>(() => {
  if (view.value === 'act') return { text: t('不选'), go: () => handDone(null) };
  if (view.value === 'sheriff') return { text: t('没选出来'), go: () => sunrise(electSheriff(g.value!, null)) };
  if (view.value === 'shoot') return { text: t('不带人'), go: () => takeShot(null) };
  if (view.value === 'badge') return { text: t('撕掉'), go: () => advance(passBadge(g.value!, null)) };
  if (view.value === 'over') return { text: t('换人数'), go: quit };
  return null;
});

// ---------------------------------------------------------------- 菜单
const knight = computed(() => (g.value?.judge ? seatsOf(g.value, 'knight')[0] : undefined));
/** 手机当法官的夜里，手机在别人手上，只留一个退出 */
const menuable = computed(() => !!g.value && view.value !== 'over' && (!g.value.judge ? !['card', 'act', 'result'].includes(view.value) : g.value.phase !== 'deal'));
const menu = computed(() => {
  const now = g.value!;
  const open = (s: Sheet) => () => {
    picks.value = [];
    sheet.value = s;
  };
  const talking = now.phase === 'speech';
  return [
    past.value.length && { art: 'i-back', text: t('撤回一步'), note: t('点错了就退回去'), go: undo },
    now.judge && { art: 'role-seer', text: t('所有人的身份'), note: t('只给法官看'), go: open('cards') },
    talking && { art: 'role-wolf', text: t('狼人自爆'), note: t('发言停下，马上天黑'), go: open('boom') },
    talking && now.board.roles.includes('knight') && !now.dueled && { art: 'role-knight', text: t('骑士决斗'), note: t('一局一次'), go: open('duel') },
    { art: 'chat', text: t('他们在说什么'), note: t('查杀、金水、跳，都在这儿'), go: open('terms') },
    { art: 'i-x', text: t('结束这局'), note: t('回到选人数'), go: async () => (await ask(t('结束这局？'), t('这局不会留下来。'))) && quit() },
  ].filter((x): x is { art: string; text: string; note: string; go: () => void } => !!x);
});
function closeSheet() {
  sheet.value = null;
  if (view.value !== 'ask') picks.value = [];
}
function undo() {
  const last = past.value[past.value.length - 1];
  past.value = past.value.slice(0, -1);
  sheet.value = null;
  picks.value = [];
  save.value = false;
  g.value = last.g;
  step.value = last.step;
  seat.value = last.seat;
  // 这两屏只是报个结果，再往前退一步才有得选
  if (['flip', 'peace'].includes(last.g.phase) && past.value.length) undo();
}
function quit() {
  sheet.value = null;
  g.value = null;
  past.value = [];
}

// ---------------------------------------------------------------- 收局复盘
const best = computed(() => (g.value?.winner && !g.value.judge ? sharpest(g.value) : null));
const recap = computed(() => {
  const now = g.value!;
  const days: { title: string; at: number; rows: { art: string; text: string }[] }[] = [];
  const add = (title: string, art: string, text: string) => {
    let d = days.find((x) => x.title === title);
    if (!d) days.push((d = { title, at, rows: [] }));
    d.rows.push({ art, text });
  };
  let at = 0;
  for (const e of now.log) {
    const day = t('第 {n} 天', { n: e.n });
    at = e.n * 2 + (e.type === 'night' ? 0 : 1);
    const a = typeof e.seat === 'number' ? no(e.seat) : '';
    const b = typeof e.to === 'number' ? no(e.to) : '';
    if (e.type === 'night' && e.night) {
      const { wolf, guard, save: saved, poison, check } = e.night;
      const title = t('第 {n} 夜', { n: e.n });
      if (guard !== null) add(title, 'role-guard', t('守卫守 {a}', { a: no(guard) }));
      add(title, 'role-wolf', wolf === null ? t('狼人谁都没选') : t('狼人选 {a}', { a: no(wolf) }));
      if (saved) add(title, 'role-witch', t('女巫救了 {a}', { a: no(wolf!) }));
      if (poison !== null) add(title, 'role-witch', t('女巫毒了 {a}', { a: no(poison) }));
      if (check !== null) add(title, 'role-seer', t(isWolf(now.players[check].role) ? '预言家查 {a}，是狼人' : '预言家查 {a}，是好人', { a: no(check) }));
      add(title, e.deaths?.length ? 'moon' : 'sun', e.deaths?.length ? t('倒下的是 {a}', { a: list(e.deaths) }) : t('平安夜'));
    } else if (e.type === 'sheriff') add(day, 'badge', a ? t('{a}当警长', { a }) : t('没选出警长'));
    else if (e.type === 'exile') add(day, `role-${now.players[e.seat!].role}`, t('{a}被投出去', { a }));
    else if (e.type === 'flip') add(day, 'role-idiot', t('{a}翻牌，留在场上', { a }));
    else if (e.type === 'tie') add(day, 'moon', t('没人出局'));
    else if (e.type === 'pk') add(day, 'chat', t('平票，再说一轮'));
    else if (e.type === 'boom') add(day, `role-${now.players[e.seat!].role}`, t('{a}自爆', { a }));
    else if (e.type === 'duel') add(day, 'role-knight', t('骑士找 {a} 决斗', { a: b }));
    else if (e.type === 'shoot') add(day, `role-${now.players[e.seat!].role}`, b ? t('{a}带走 {b}', { a, b }) : t('{a}没带人', { a }));
    else if (e.type === 'badge') add(day, 'badge', b ? t('警徽给了 {b}', { b }) : t('警徽撕了'));
  }
  // 选警长在公布昨晚之前，记录里排在前面，看的时候还是先夜后天
  return days.sort((x, y) => x.at - y.at);
});

// ---------------------------------------------------------------- 存档和屏幕
watch([g, step, seat], () => {
  if (g.value) saveGame(g.value.phase === 'over' ? null : { g: g.value, step: step.value, seat: seat.value, secs: secs.value });
  else if (!unfinished.value) saveGame(null);
});
// 夜里是蓝底，状态栏的字跟着变白
watch(night, (dark) => uni.setNavigationBarColor({ frontColor: dark ? '#ffffff' : '#000000', backgroundColor: '#ffffff', fail: () => undefined } as any), { immediate: true });
const awake = (on: boolean) => uni.setKeepScreenOn({ keepScreenOn: on, fail: () => undefined });
awake(true);
onUnmounted(() => {
  clearInterval(timer);
  awake(false);
});
</script>

<style lang="scss" scoped>
.who { width: 380rpx; height: 380rpx; margin: 10rpx 0; animation: mg-pop .42s cubic-bezier(.2, 1.7, .4, 1); }
.small { flex: none; width: 170rpx; height: 170rpx; }
.huge { font-size: 170rpx; line-height: 1.1; white-space: nowrap; }
.line { font-size: 78rpx; line-height: 1.2; max-width: 660rpx; margin: 10rpx 0 14rpx; }
.ask { font-size: 60rpx; line-height: 1.2; margin: 14rpx 0 16rpx; &.big { font-size: 88rpx; } }
.tight { max-width: 660rpx; margin-bottom: 18rpx; line-height: 1.4; }
.say { color: #ffd400; }
.paper { flex: none; width: 640rpx; box-sizing: border-box; padding: 44rpx 48rpx 50rpx; border-radius: 60rpx; background: #fff; color: #111114; display: flex; flex-direction: column; align-items: center; animation: mg-pop .35s cubic-bezier(.2, 1.5, .4, 1); }
.paper-i { width: 300rpx; height: 315rpx; margin: 14rpx 0 6rpx; }
.paper-n { font-size: 104rpx; line-height: 1.15; }
.paper-j { margin-top: 14rpx; font-size: 34rpx; font-weight: 700; line-height: 1.45; }
.paper-t { margin-top: 16rpx; font-size: 28rpx; font-weight: 500; line-height: 1.5; color: #6b6b76; }
.paper-m { margin-top: 22rpx; padding: 12rpx 28rpx; border-radius: 30rpx; background: #111114; color: #fff; font-size: 28rpx; }
.result { font-size: 66rpx; line-height: 1.2; }
.me { flex: none; box-sizing: border-box; width: 674rpx; display: flex; align-items: center; padding: 14rpx 28rpx 14rpx 18rpx; border-radius: 44rpx; background: #fff; color: #111114; text-align: left; }
.me-i { flex: none; width: 104rpx; height: 109rpx; margin-right: 20rpx; }
.me-c { display: flex; flex-direction: column; min-height: 124rpx; justify-content: center; }
.me-n { font-size: 40rpx; line-height: 1.15; }
.me-j { margin-top: 4rpx; font-size: 25rpx; font-weight: 500; line-height: 1.35; }
.read { display: flex; align-items: center; width: 674rpx; margin-bottom: 12rpx; text-align: left; }
.read-i { flex: none; width: 120rpx; height: 126rpx; margin-right: 24rpx; }
.read-t { font-size: 48rpx; line-height: 1.22; }
.save { box-sizing: border-box; width: 674rpx; min-height: 88rpx; display: flex; align-items: center; margin-bottom: 14rpx; padding: 10rpx 12rpx 10rpx 32rpx; border-radius: 44rpx; background: rgba(255, 255, 255, .18); font-size: 28rpx; text-align: left; }
.save-t { flex: 1; }
.save-b { flex: none; padding: 14rpx 32rpx; border-radius: 34rpx; background: #fff; color: #111114; font-size: 32rpx; &.on { background: #ffd400; } }
.sign { min-height: 64rpx; margin-top: 12rpx; font-size: 40rpx; line-height: 64rpx; &.show { padding: 0 34rpx; border-radius: 32rpx; background: #ffd400; color: #111114; } }
.fallen { display: flex; justify-content: center; margin-bottom: 20rpx; }
.fallen-i { width: 280rpx; height: 280rpx; transform: rotate(90deg); }
.clock { position: relative; overflow: hidden; width: 480rpx; height: 92rpx; margin-top: 18rpx; border-radius: 46rpx; background: rgba(17, 17, 20, .14); &.still .clock-f { opacity: .5; } }
.clock-f { position: absolute; left: 0; top: 0; bottom: 0; background: #fff; transition: width 1s linear; }
.low .clock-f { background: #ff4b2b; }
.clock-t { position: relative; font-size: 46rpx; line-height: 92rpx; }
.aside { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; margin-top: 22rpx; font-size: 28rpx; }
.aside-t { padding: 12rpx; }
.aside-b { padding: 12rpx; text-decoration: underline; text-underline-offset: 6rpx; }
.over { display: flex; flex-direction: column; align-items: center; padding-bottom: 10rpx; }
.best { box-sizing: border-box; width: 674rpx; display: flex; align-items: center; margin-top: 18rpx; padding: 14rpx 30rpx 14rpx 20rpx; border-radius: 44rpx; background: #111114; color: #fff; font-size: 28rpx; text-align: left; }
.best-i { flex: none; width: 84rpx; height: 84rpx; margin-right: 18rpx; }
.day { width: 674rpx; box-sizing: border-box; margin-top: 18rpx; padding: 28rpx 32rpx; text-align: left; }
.day-t { display: block; margin-bottom: 10rpx; font-size: 38rpx; }
.day-r { display: flex; align-items: center; min-height: 68rpx; font-size: 30rpx; }
.day-i { flex: none; width: 54rpx; height: 56rpx; margin-right: 20rpx; }
.mg-btn.dots { flex: none; width: 124rpx; }
.dot { width: 14rpx; height: 14rpx; margin: 0 5rpx; border-radius: 50%; background: #111114; }
.item { display: flex; align-items: center; margin-bottom: 14rpx; padding: 16rpx 26rpx; border-radius: 40rpx; background: #f4f5f7; }
.item-on { transform: scale(.98); }
.item-i { flex: none; width: 72rpx; height: 72rpx; margin-right: 24rpx; }
.item-c { display: flex; flex-direction: column; }
.item-t { font-size: 36rpx; line-height: 1.25; }
.item-n { font-size: 26rpx; font-weight: 500; color: #6b6b76; }
.terms { max-height: 760rpx; }
.term { margin-bottom: 20rpx; }
.term-w { display: block; font-size: 36rpx; line-height: 1.3; }
.term-m { display: block; font-size: 29rpx; font-weight: 500; line-height: 1.45; color: #55555f; }
.sheet-n { display: block; margin: -10rpx 0 18rpx; font-size: 29rpx; font-weight: 500; line-height: 1.5; }
.mg-dock.sheet-d { padding: 20rpx 0 0; .mg-btn.main { margin: 0; } }
.line, .ask, .tight, .paper-j, .paper-t { text-wrap: balance; }
/* 中文只在标点后面折行，不把词拆开 */
.line, .ask, .read-t, .result, .tight { word-break: keep-all; overflow-wrap: anywhere; }
/* 矮屏：主角小一点，按钮上面的字才放得下 */
.short .who { width: 270rpx; height: 270rpx; }
.short .save { min-height: 76rpx; margin-bottom: 6rpx; }
.short .tight { margin-bottom: 8rpx; }
.short .huge { font-size: 130rpx; }
.short .paper { padding: 26rpx 40rpx 32rpx; }
.short .paper-i { width: 200rpx; height: 210rpx; }
.short .paper-n { font-size: 84rpx; }
.en .huge { font-size: 130rpx; }
.en .line { font-size: 68rpx; }
.en .read-t { font-size: 44rpx; line-height: 1.12; }
.en .ask { font-size: 54rpx; }
.en .ask.big { font-size: 78rpx; }
</style>

<style lang="scss">
@import './poster.scss';
</style>
