// 第二批游戏的规则：敢不敢的赌注、逛三园的节拍、选择题出题、转盘落点。
import { randInt, shuffle } from './rng.js';

/** 敢不敢：做到一次，下一位的赌注多一口，最多三口；有人认罚就归一。 */
export const MAX_STAKE = 3;
export const nextStake = (stake, done) => (done ? Math.min(stake + 1, MAX_STAKE) : 1);

/** 逛三园：每人四拍，走过一圈就快一点，最快约每秒两拍。 */
export const BEATS_PER_TURN = 4;
export const beatMs = (turn) => Math.max(480, 900 - Math.max(0, turn) * 25);

/**
 * 出一道四选一。干扰项优先从同组里挑（例如同一个洲的国旗），不够再从全部里补。
 * @template {{ a: string, group?: string }} T
 * @param {T[]} bank
 * @param {T} item
 * @returns {{ options: string[], answer: number }}
 */
export function makeQuiz(bank, item, rng = Math.random, count = 4) {
  const others = shuffle(rng, bank.filter((x) => x.a !== item.a));
  const near = item.group ? others.filter((x) => x.group === item.group) : [];
  const wrong = [...new Set([...near, ...others].map((x) => x.a))].slice(0, count - 1);
  if (wrong.length < count - 1) throw new RangeError('题库太小，凑不齐选项');
  const options = shuffle(rng, [item.a, ...wrong]);
  return { options, answer: options.indexOf(item.a) };
}

/**
 * 转盘：先定结果再算角度，动画只是演给大家看的。
 * @param {number} from 当前已经转过的角度
 * @returns {{ index: number, angle: number }} angle 比 from 至少多转 5 圈，停在第 index 格靠中间的位置
 */
export function spinWheel(from, slots, rng = Math.random) {
  const index = randInt(rng, 0, slots - 1);
  const size = 360 / slots;
  // 指针在正上方，第 i 格的中心在顺时针 i*size 处，要把它转回到顶上
  const stop = (360 - index * size + (rng() - 0.5) * size * 0.7 + 360) % 360;
  return { index, angle: (Math.floor(from / 360) + 6) * 360 + stop };
}
/** 转瓶子：任意角度，停哪儿算哪儿。 */
export const spinBottle = (from, rng = Math.random) => from + 1800 + randInt(rng, 0, 359);

