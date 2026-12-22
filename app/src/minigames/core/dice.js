// 骰盅：摇骰子 + 牌型判断 + 吹牛（大话骰）点数统计。
import { randInt } from './rng.js';

export const MAX_DICE = 6;

export function rollDice(count, rng = Math.random) {
  if (!Number.isInteger(count) || count < 1 || count > MAX_DICE) {
    throw new RangeError(`骰子数量必须在 1 到 ${MAX_DICE} 之间`);
  }
  return Array.from({ length: count }, () => randInt(rng, 1, 6));
}

/** 返回总点数和牌型名称（豹子 / 顺子 / 对子 / 散点）。 */
export function summarize(dice) {
  const sum = dice.reduce((a, b) => a + b, 0);
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const d of dice) counts[d]++;
  const maxSame = Math.max(...counts);
  const sorted = [...dice].sort((a, b) => a - b);
  const isStraight =
    dice.length >= 3 && sorted.every((d, i) => i === 0 || d === sorted[i - 1] + 1);
  let pattern = '散点';
  if (dice.length >= 2 && maxSame === dice.length) pattern = '豹子';
  else if (isStraight) pattern = '顺子';
  else if (maxSame >= 2) pattern = '对子';
  return { sum, counts, pattern };
}

/** 吹牛里某个点数一共有几个。onesWild 为 true 时 1 点可以当任意点。 */
export function countFace(dice, face, onesWild = true) {
  return dice.filter((d) => d === face || (onesWild && face !== 1 && d === 1)).length;
}
