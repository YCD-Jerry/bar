// 抓手指：手机当庄家念词。一串词里混着"口令词"和长得像的"假口令"，
// 口令词出现的瞬间，掌心抓、手指逃。
import { randInt, pick } from './rng.js';

/**
 * 生成一轮词序列，最后一个一定是口令词。
 * @returns {{word:string, kind:'filler'|'decoy'|'trigger', delayMs:number}[]}
 *   delayMs 是这个词出现前要等多久，节奏忽快忽慢才抓不准。
 */
export function buildRound({
  trigger,
  decoys = [],
  fillers = [],
  rng = Math.random,
  minBefore = 3,
  maxBefore = 9,
  decoyChance = 0.3,
  minDelayMs = 650,
  maxDelayMs = 1500,
} = {}) {
  if (!trigger) throw new Error('需要一个口令词');
  if (fillers.length === 0) throw new Error('需要至少一个普通词');
  const before = randInt(rng, minBefore, maxBefore);
  const seq = [];
  let last = null;
  for (let i = 0; i < before; i++) {
    const useDecoy = decoys.length > 0 && rng() < decoyChance;
    const pool = useDecoy ? decoys : fillers;
    let word = pick(rng, pool);
    if (word === last && pool.length > 1) word = pool[(pool.indexOf(word) + 1) % pool.length];
    last = word;
    seq.push({
      word,
      kind: useDecoy ? 'decoy' : 'filler',
      delayMs: randInt(rng, minDelayMs, maxDelayMs),
    });
  }
  seq.push({ word: trigger, kind: 'trigger', delayMs: randInt(rng, minDelayMs, maxDelayMs) });
  return seq;
}
