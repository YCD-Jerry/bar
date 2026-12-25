import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WOLF_MIN, WOLF_MAX, GODS, WOLF_KINGS, isWolf, wolfRules, wolfBoard, villagers, packSize, boardProblem, wolfDeal,
  aliveSeats, seatsOf, nightfall, nightSteps, canPick, canSave, packTarget, nightAct, endNight, electSheriff, proceed,
  shoot, passBadge, wordsDone, speakOrder, toVote, votable, voters, tie, exile, boom, duel, wolfWinner, sharpest,
  createRng, randInt,
} from '../src/minigames/core/index.js';

/** 固定身份开一局：roles 按座位写。 */
function table(roles, rules = {}, judge = true) {
  const board = { wolves: roles.filter((r) => r === 'wolf').length, roles: roles.filter((r) => r !== 'wolf' && r !== 'villager') };
  const g = wolfDeal({ count: roles.length, judge, board, rules });
  return { ...g, players: roles.map((role) => ({ role, alive: true, flipped: false })) };
}
/** 法官局过一夜。acts: { guard, wolf, witch: {save, poison}, seer } */
function night(g, acts = {}) {
  let s = nightfall(g);
  for (const { role, seat } of nightSteps(s)) {
    const a = acts[role];
    s = nightAct(s, seat === null || a === undefined ? {} : typeof a === 'object' ? a : { target: a });
  }
  return endNight(s);
}
const upTo = (g, phase) => { while (g.phase !== phase && ['dawn', 'words', 'flip', 'peace'].includes(g.phase)) g = g.phase === 'words' ? wordsDone(g) : proceed(g); return g; };
const NINE = ['wolf', 'wolf', 'wolf', 'seer', 'witch', 'hunter', 'villager', 'villager', 'villager'];

test('狼人杀：推荐板子都开得了，9 人和 12 人是标准局', () => {
  for (let n = WOLF_MIN; n <= WOLF_MAX; n++) for (const judge of [true, false]) {
    const b = wolfBoard(n, judge);
    assert.equal(boardProblem(n, b, judge), null);
    const roles = wolfDeal({ count: n, judge, rng: createRng(n) }).players.map((p) => p.role);
    assert.equal(roles.length, n);
    assert.equal(roles.filter(isWolf).length, b.wolves);
    assert.equal(roles.includes('witch'), judge);
  }
  assert.deepEqual(wolfBoard(9), { wolves: 3, roles: ['seer', 'witch', 'hunter'] });
  assert.equal(villagers(12, wolfBoard(12)), 4);
  assert.throws(() => wolfDeal({ count: 5 }));
  assert.equal(boardProblem(6, { wolves: 3, roles: [] }), 'wolves');
  assert.equal(boardProblem(6, { wolves: 0, roles: ['seer'] }), 'nowolf');
  assert.equal(boardProblem(6, { wolves: 1, roles: ['seer', 'witch', 'hunter', 'guard', 'idiot'] }), 'villagers');
  assert.equal(boardProblem(6, { wolves: 2, roles: ['witch'] }, false), 'witch');
});

test('狼人杀：救人、毒人、守人的结算', () => {
  const g = table(['wolf', 'wolf', 'wolf', 'seer', 'witch', 'guard', 'villager', 'villager', 'villager']);
  assert.deepEqual(night(g, { wolf: 6 }).deaths, [6]);
  assert.deepEqual(night(g, { wolf: 6, guard: 6 }).deaths, []);
  assert.deepEqual(night(g, { wolf: 6, witch: { save: true } }).deaths, []);
  assert.deepEqual(night(g, { wolf: 6, guard: 6, witch: { save: true } }).deaths, [6], '同守同救还是死');
  assert.deepEqual(night({ ...g, rules: { ...g.rules, doubleDies: false } }, { wolf: 6, guard: 6, witch: { save: true } }).deaths, []);
  assert.deepEqual(night(g, { wolf: 6, witch: { poison: 0 } }).deaths, [0, 6]);
  assert.throws(() => night(g, { wolf: 6, witch: { save: true, poison: 0 } }), '默认一晚一瓶');
  assert.deepEqual(night(g, { guard: 0, witch: { poison: 0 } }).deaths, [0], '守卫挡不住毒');
  const two = night(night(g, { wolf: 6, witch: { save: true } }), {});
  assert.equal(two.potions.save, false);
  assert.throws(() => night(two, { wolf: 7, witch: { save: true } }), '解药只有一瓶');
});

test('狼人杀：女巫自救看规则，守卫不能连守', () => {
  const g = table(NINE);
  const at = (rules, n) => canSave({ ...g, rules: { ...g.rules, ...rules }, n, tonight: { ...g.tonight, wolf: 4 } });
  assert.deepEqual([at({}, 1), at({}, 2), at({ selfSave: 'always' }, 2), at({ selfSave: 'never' }, 1)], [true, false, true, false]);
  const h = table(['wolf', 'wolf', 'seer', 'guard', 'villager', 'villager', 'villager']);
  const after = night(h, { guard: 4, wolf: 4 });
  assert.equal(canPick(after, 'guard', 3, 4), false);
  assert.equal(canPick({ ...after, rules: { ...after.rules, repeatGuard: true } }, 'guard', 3, 4), true);
  assert.equal(canPick(after, 'guard', 3, 3), true, '可以守自己');
  assert.equal(canPick(night(after, {}), 'guard', 3, 4), true, '空一晚就能再守');
  assert.equal(canPick(after, 'seer', 2, 2), false, '不能验自己');
});

test('狼人杀：猎人开枪，被毒的不行；狼王被投能带人，自爆不能；白狼王反过来', () => {
  const g = table(NINE);
  let s = proceed(night(g, { wolf: 5 }));
  assert.equal(s.phase, 'shoot');
  s = shoot(s, 0);
  assert.equal(s.players[0].alive, false);
  assert.equal(proceed(night(g, { witch: { poison: 5 } })).phase, 'words', '第一夜有遗言，但不能开枪');
  const k = table(['king', 'wolf', 'white', 'seer', 'witch', 'hunter', 'villager', 'villager', 'villager']);
  const day = upTo(night(k), 'speech');
  assert.equal(exile(toVote(day), 0).phase, 'shoot');
  assert.equal(boom(day, 0).phase, 'night');
  assert.equal(boom(day, 2).phase, 'shoot');
  assert.equal(boom(day, 6), null, '好人不能自爆');
  assert.equal(exile(toVote(day), 2).phase, 'words');
});

test('狼人杀：白痴翻牌留在场上，不能再投票也不再被投', () => {
  const g = table(['wolf', 'wolf', 'seer', 'idiot', 'villager', 'villager', 'villager']);
  const s = exile(toVote(upTo(night(g), 'speech')), 3);
  assert.equal(s.phase, 'flip');
  assert.equal(s.players[3].alive, true);
  const next = upTo(night(proceed(s)), 'speech');
  assert.equal(votable(next).includes(3), false);
  assert.equal(voters(next).includes(3), false);
  assert.throws(() => exile(toVote(next), 3));
});

test('狼人杀：骑士一局决斗一次，错了自己走、发言接着往下', () => {
  const g = table(['wolf', 'wolf', 'seer', 'knight', 'villager', 'villager', 'villager']);
  const day = upTo(night(g), 'speech');
  const hit = duel(day, 0);
  assert.equal(hit.players[0].alive, false);
  assert.equal(hit.phase, 'night');
  assert.equal(duel({ ...hit, phase: 'speech' }, 1), null);
  const order = speakOrder(day);
  const mid = { ...day, cursor: 5 };
  const miss = duel(mid, 4);
  assert.equal(miss.players[3].alive, false);
  assert.equal(miss.phase, 'speech');
  assert.equal(speakOrder(miss)[miss.cursor], order[5], '轮到的还是同一个人');
});

test('狼人杀：警长开头，发言顺序定下来不再变', () => {
  const g = table(NINE, { sheriff: true });
  let s = night(g, { wolf: 6 });
  assert.equal(s.phase, 'sheriff');
  s = electSheriff(s, 3);
  assert.deepEqual(s.deaths, [6], '先选警长，再公布昨晚');
  s = upTo(s, 'speech');
  assert.deepEqual(speakOrder(s), [4, 5, 7, 8, 0, 1, 2, 3]);
  assert.deepEqual(speakOrder({ ...s, dir: -1 }), [2, 1, 0, 8, 7, 5, 4, 3]);
  const out = exile(toVote(s), 3);
  assert.equal(out.phase, 'badge');
  assert.equal(passBadge(out, 5).sheriff, 5);
  assert.equal(passBadge(out, null).sheriff, null);
});

test('狼人杀：没警长时从倒下的人旁边开始；平安夜从一号开始', () => {
  const g = table(NINE);
  assert.equal(speakOrder(upTo(night(g, { wolf: 6 }), 'speech'))[0], 7);
  assert.equal(speakOrder(upTo(night(g), 'speech'))[0], 0);
});

test('狼人杀：平票再说一轮，再平就没人出局', () => {
  const day = toVote(upTo(night(table(NINE)), 'speech'));
  const pk = tie(day, [7, 0]);
  assert.deepEqual(speakOrder(pk), [0, 7]);
  assert.deepEqual(votable(pk), [0, 7]);
  assert.equal(voters(pk).includes(7), false);
  assert.equal(tie(toVote(pk), [0, 7]).phase, 'peace');
  assert.equal(proceed(tie(toVote(pk), [0, 7])).phase, 'night');
  assert.equal(tie({ ...day, rules: { ...day.rules, pk: false } }, [0, 7]).phase, 'peace');
});

test('狼人杀：屠边、屠城和狼刀在先', () => {
  const g = table(NINE);
  const kill = (seats, rules = {}) => ({ ...g, rules: { ...g.rules, ...rules }, players: g.players.map((p, i) => ({ ...p, alive: !seats.includes(i) })) });
  assert.equal(wolfWinner(kill([6, 7, 8])), 'wolves');
  assert.equal(wolfWinner(kill([3, 4, 5])), 'wolves');
  assert.equal(wolfWinner(kill([6, 7, 8], { side: false })), null);
  assert.equal(wolfWinner(kill([3, 4, 5, 6, 7, 8], { side: false })), 'wolves');
  assert.equal(wolfWinner(kill([0, 1, 2])), 'good');
  // 最后一只狼被毒，同一晚最后一个平民倒下：狼人赢
  assert.equal(night(kill([0, 1, 6, 7]), { wolf: 8, witch: { poison: 2 } }).winner, 'wolves');
  assert.equal(night(kill([0, 1, 6]), { wolf: 8, witch: { poison: 2 } }).winner, 'good');
});

test('狼人杀：遗言按规则来', () => {
  const g = table(NINE);
  const says = (words, n) => proceed(night({ ...g, n: n - 1, rules: { ...g.rules, words } }, { wolf: 6 })).phase === 'words';
  assert.deepEqual(['first', 'day', 'all', 'none'].map((w) => [says(w, 1), says(w, 2)]), [[true, false], [false, false], [true, true], [false, false]]);
  const day = toVote(upTo(night(g), 'speech'));
  assert.equal(exile(day, 6).phase, 'words');
  assert.equal(exile({ ...day, rules: { ...day.rules, words: 'none' } }, 6).phase, 'night');
});

test('狼人杀：没法官时一人点一下，狼队听多数的', () => {
  let g = table(['wolf', 'seer', 'wolf', 'guard', 'villager', 'villager', 'wolf'], {}, false);
  assert.equal(g.phase, 'night');
  assert.equal(nightSteps(g).length, 7);
  for (const target of [4, 0, 5, 3, 0, 2, 5]) g = nightAct(g, { target });
  assert.equal(g.tonight.wolf, 5);
  assert.equal(g.tonight.check, 0);
  assert.equal(g.tonight.guard, 3);
  assert.equal(packTarget({ ...g, tonight: { ...g.tonight, picks: { 0: 4, 2: 5 } } }), 5, '票数一样听最后一个');
  const s = endNight(g);
  assert.deepEqual(s.deaths, [5]);
  assert.equal(sharpest(s).hits, 1);
});

test('狼人杀：出局的神也照样叫，免得露馅', () => {
  const g = table(NINE);
  const dead = { ...g, players: g.players.map((p, i) => ({ ...p, alive: i !== 3 })) };
  assert.deepEqual(nightSteps(dead).map((s) => [s.role, s.seat]), [['wolf', 0], ['witch', 4], ['seer', null]]);
});

test('狼人杀：随机打两万局，每局都收得了场，状态能存能取，不会改旧状态', () => {
  const wins = { good: 0, wolves: 0 };
  const seen = new Set();
  for (let seed = 1; seed <= 20000; seed++) {
    const rng = createRng(seed);
    const flip = () => rng() < 0.5;
    const any = (xs) => xs[randInt(rng, 0, xs.length - 1)];
    const maybe = (xs) => (xs.length && rng() < 0.85 ? any(xs) : null);
    const count = randInt(rng, WOLF_MIN, WOLF_MAX);
    const judge = flip();
    let board = wolfBoard(count, judge);
    if (flip()) {
      const roles = [...GODS, ...WOLF_KINGS].filter((r) => flip() && (judge || r !== 'witch'));
      const custom = { wolves: randInt(rng, 0, 4), roles };
      if (!boardProblem(count, custom, judge)) board = custom;
    }
    const rules = { side: flip(), sheriff: flip(), open: flip(), pk: flip(), selfSave: any(['first', 'always', 'never']), words: any(['first', 'day', 'all', 'none']), doubleDies: flip(), repeatGuard: flip(), twoPotions: flip(), poisonedShot: flip() };
    let g = wolfDeal({ count, judge, board, rules, rng });
    let steps = 0;
    while (g.phase !== 'over') {
      assert.ok(++steps < 2000, `第 ${seed} 局停不下来`);
      seen.add(g.phase);
      const before = seed % 40 === 0 ? JSON.stringify(g) : '';
      const live = aliveSeats(g);
      let next;
      if (g.phase === 'deal') next = nightfall(g);
      else if (g.phase === 'night') {
        const step = nightSteps(g)[g.cursor];
        if (!step) next = endNight(g);
        else if (step.seat === null) next = nightAct(g);
        else if (step.role === 'witch') {
          const save = canSave(g) && flip();
          const poison = g.potions.poison && (!save || rules.twoPotions) && flip() ? any(live.filter((i) => canPick(g, 'witch', step.seat, i))) : null;
          next = nightAct(g, { save, poison });
        } else next = nightAct(g, { target: maybe(live.filter((i) => canPick(g, step.role, step.seat, i))) });
      } else if (g.phase === 'sheriff') next = electSheriff(g, maybe(live));
      else if (g.phase === 'speech') {
        const order = speakOrder(g);
        assert.ok(order.length > 0 && order.every((i) => g.players[i].alive));
        assert.ok(g.cursor <= order.length);
        next = rng() < 0.06 ? boom(g, any(live)) : rng() < 0.06 ? duel(g, any(live)) : null;
        next ||= g.cursor + 1 < order.length ? { ...g, cursor: g.cursor + 1 } : toVote(g);
      } else if (g.phase === 'vote') {
        const can = votable(g);
        next = rng() < 0.25 || !can.length ? tie(g, can.length > 1 && flip() ? can.slice(0, 2) : null) : exile(g, any(can));
      } else if (g.phase === 'shoot') next = shoot(g, maybe(live));
      else if (g.phase === 'badge') next = passBadge(g, maybe(live));
      else if (g.phase === 'words') next = wordsDone(g);
      else next = proceed(g);
      if (before) {
        assert.equal(JSON.stringify(g), before, '旧状态不能被改');
        assert.deepEqual(JSON.parse(JSON.stringify(next)), next);
      }
      g = next;
    }
    wins[g.winner]++;
    assert.equal(g.winner === 'good', !seatsOf(g, 'wolf').some((i) => g.players[i].alive) && g.winner === 'good');
    assert.equal(packSize(board), seatsOf(g, 'wolf').length);
  }
  assert.ok(wins.good > 1000 && wins.wolves > 1000, JSON.stringify(wins));
  assert.deepEqual([...seen].sort(), ['badge', 'dawn', 'deal', 'flip', 'night', 'peace', 'sheriff', 'shoot', 'speech', 'vote', 'words']);
});

test('狼人杀：默认规则按人数分屠边屠城', () => {
  assert.equal(wolfRules(8).side, false);
  assert.equal(wolfRules(9).side, true);
});
