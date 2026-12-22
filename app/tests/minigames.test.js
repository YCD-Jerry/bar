import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRng, randInt, shuffle, createDeck,
  rollDice, summarize, countFace,
  createNumberBomb, guess, remaining,
  buildRound, createFuse, tickIntervalMs, FUSE_PRESETS,
  deal, eliminate, winner, recommendedSetup,
  nextStake, MAX_STAKE, beatMs, makeQuiz, spinWheel, spinBottle,
} from '../src/minigames/core/index.js';
import { existsSync } from 'node:fs';
import * as zh from '../src/minigames/content.js';
import * as en from '../src/minigames/content.en.js';
import { GAMES, HALL, RANKED_GAMES, HUES } from '../src/utils/minigame-catalog.js';

test('rng: 同一个种子结果可复现，且落在范围内', () => {
  const a = createRng(42), b = createRng(42);
  for (let i = 0; i < 200; i++) {
    const x = randInt(a, 1, 6);
    assert.equal(x, randInt(b, 1, 6));
    assert.ok(x >= 1 && x <= 6);
  }
});

test('shuffle / deck: 不丢牌，抽完会重洗', () => {
  const rng = createRng(1);
  const items = [1, 2, 3, 4, 5];
  assert.deepEqual(shuffle(rng, items).sort(), items);
  const deck = createDeck(items, rng);
  const first = Array.from({ length: 5 }, () => deck.draw()).sort();
  assert.deepEqual(first, items);
  assert.ok(items.includes(deck.draw()));
});

test('dice: 数量校验、牌型、吹牛统计', () => {
  assert.equal(rollDice(5, createRng(7)).length, 5);
  assert.throws(() => rollDice(0));
  assert.throws(() => rollDice(7));
  assert.equal(summarize([3, 3, 3]).pattern, '豹子');
  assert.equal(summarize([2, 4, 3]).pattern, '顺子');
  assert.equal(summarize([2, 2, 5]).pattern, '对子');
  assert.equal(summarize([1, 3, 6]).pattern, '散点');
  assert.equal(summarize([1, 3, 6]).sum, 10);
  assert.equal(countFace([1, 1, 4, 4, 6], 4), 4);
  assert.equal(countFace([1, 1, 4, 4, 6], 4, false), 2);
  assert.equal(countFace([1, 1, 4, 4, 6], 1), 2);
});

test('numberBomb: 范围收缩、越界无效、踩雷结束', () => {
  let s = createNumberBomb({ min: 1, max: 100, rng: createRng(3) });
  const bomb = s.bomb;
  assert.ok(bomb >= 1 && bomb <= 100);
  assert.equal(guess(s, 0).result, 'invalid');
  assert.equal(guess(s, 101).result, 'invalid');
  assert.equal(guess(s, 1.5).result, 'invalid');
  if (bomb > 1) {
    const r = guess(s, bomb - 1);
    assert.equal(r.result, 'low');
    s = r.state;
    assert.equal(s.low, bomb - 1);
    assert.equal(guess(s, bomb - 1).result, 'invalid');
  }
  const before = remaining(s);
  assert.ok(before >= 1);
  const boom = guess(s, bomb);
  assert.equal(boom.result, 'boom');
  assert.equal(boom.state.over, true);
  assert.equal(guess(boom.state, bomb).result, 'invalid');
});

test('fingerGrab: 最后一个一定是口令，前面不会出现口令', () => {
  for (let seed = 0; seed < 50; seed++) {
    const seq = buildRound({
      trigger: '干杯', decoys: ['干饭', '干净'], fillers: ['冰块', '柠檬', '卡座'], rng: createRng(seed),
    });
    assert.ok(seq.length >= 4 && seq.length <= 10);
    assert.equal(seq.at(-1).kind, 'trigger');
    assert.equal(seq.filter((s) => s.kind === 'trigger').length, 1);
    assert.ok(seq.slice(0, -1).every((s) => s.word !== '干杯'));
    assert.ok(seq.every((s) => s.delayMs >= 650 && s.delayMs <= 1500));
  }
  assert.throws(() => buildRound({ fillers: ['a'] }));
});

test('timeBomb: 引线在预设范围内，滴答越来越快', () => {
  for (const key of Object.keys(FUSE_PRESETS)) {
    const ms = createFuse(key, createRng(9));
    assert.ok(ms >= FUSE_PRESETS[key].minMs && ms <= FUSE_PRESETS[key].maxMs);
  }
  assert.ok(tickIntervalMs(0) > tickIntervalMs(0.5));
  assert.ok(tickIntervalMs(0.5) > tickIntervalMs(1));
  assert.ok(tickIntervalMs(5) >= 150);
});

test('undercover: 发牌人数正确，胜负判断', () => {
  for (let n = 4; n <= 12; n++) {
    const rec = recommendedSetup(n);
    const s = deal({ playerCount: n, pair: ['啤酒', '香槟'], rng: createRng(n) });
    assert.equal(s.players.length, n);
    assert.equal(s.players.filter((p) => p.role === 'undercover').length, rec.undercovers);
    assert.equal(s.players.filter((p) => p.role === 'blank').length, rec.blanks);
    assert.notEqual(s.civilianWord, s.undercoverWord);
    assert.equal(winner(s), null);
  }
  assert.throws(() => deal({ playerCount: 3, pair: ['a', 'b'] }));
  assert.throws(() => deal({ playerCount: 4, pair: ['a', 'b'], undercovers: 2 }));

  let s = deal({ playerCount: 5, pair: ['啤酒', '香槟'], rng: createRng(5) });
  const spy = s.players.findIndex((p) => p.role === 'undercover');
  assert.equal(winner(eliminate(s, spy)), 'civilians');
  // 平民一个个出局，直到卧底追平
  const civs = s.players.map((p, i) => (p.role === 'civilian' ? i : -1)).filter((i) => i >= 0);
  s = eliminate(s, civs[0]);
  s = eliminate(s, civs[1]);
  assert.equal(winner(s), null); // 1 卧底 vs 2 平民
  s = eliminate(s, civs[2]);
  assert.equal(winner(s), 'undercovers'); // 1 vs 1
});

test('敢不敢: 赌注逐次加码，有上限，认罚归一', () => {
  assert.equal(nextStake(1, true), 2);
  assert.equal(nextStake(MAX_STAKE, true), MAX_STAKE);
  assert.equal(nextStake(MAX_STAKE, false), 1);
});

test('逛三园: 节拍越来越快，但有下限', () => {
  assert.ok(beatMs(0) > beatMs(5));
  assert.equal(beatMs(1000), 480);
});

test('四选一: 选项不重复、含正确答案、干扰项先挑同组', () => {
  for (const { EMOJI_BANK, FLAG_BANK } of [zh, en]) for (const bank of [EMOJI_BANK, FLAG_BANK]) {
    assert.equal(new Set(bank.map((x) => x.a)).size, bank.length);
    assert.equal(new Set(bank.map((x) => x.q)).size, bank.length);
    bank.forEach((item, i) => {
      const { options, answer } = makeQuiz(bank, item, createRng(i));
      assert.equal(options.length, 4);
      assert.equal(new Set(options).size, 4);
      assert.equal(options[answer], item.a);
      if (item.group) assert.ok(options.every((o) => bank.find((x) => x.a === o).group === item.group));
    });
  }
  assert.throws(() => makeQuiz([{ a: '一' }, { a: '二' }], { a: '一' }));
  for (const { q } of zh.FLAG_BANK) assert.ok(existsSync(new URL(`../src/minigames/static/flags/${q}.svg`, import.meta.url)), q);
});

test('转盘: 至少转五圈，指针落在说好的那一格里', () => {
  let from = 0;
  for (let seed = 0; seed < 200; seed++) {
    const { index, angle } = spinWheel(from, 8, createRng(seed));
    assert.ok(angle - from >= 1800);
    const under = (360 - (angle % 360)) % 360; // 转完以后，盘面上哪个角度停在指针下
    assert.equal(Math.round(under / 45) % 8, index);
    from = angle;
  }
  assert.ok(spinBottle(100, createRng(1)) >= 1900);
  assert.equal(zh.WHEEL.length, 8);
  assert.equal(en.WHEEL.length, 8);
});

test('题库: 没有重复题，中英文都有规则，游戏厅不漏不重', () => {
  for (const c of [zh, en]) {
    for (const k of ['LIKELY', 'DARES', 'SIGNS']) assert.equal(new Set(c[k]).size, c[k].length, k);
    for (const k of ['RIDDLES', 'BOSS_CARDS', 'WHEEL']) assert.equal(new Set(c[k].map((x) => x[0])).size, c[k].length, k);
    assert.equal(new Set(c.GARDENS.map((x) => x[1])).size, c.GARDENS.length);
    for (const g of GAMES) assert.ok(c.RULES[g.id]?.length, g.id);
  }
  const all = [...GAMES, ...RANKED_GAMES];
  assert.ok(all.every((g) => HUES[g.hue]));
  assert.deepEqual(HALL.flatMap((h) => h.games.map((g) => g.id)).sort(), all.map((g) => g.id).sort());
});
