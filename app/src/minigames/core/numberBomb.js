// 数字炸弹：范围内藏一个炸弹数字，轮流猜，范围越缩越小，猜中的人喝。
import { randInt } from './rng.js';

export function createNumberBomb({ min = 1, max = 100, rng = Math.random } = {}) {
  if (max - min < 2) throw new RangeError('范围至少要能容纳 3 个数字');
  return { low: min - 1, high: max + 1, bomb: randInt(rng, min, max), turns: 0, over: false };
}

/**
 * 猜一个数字。返回新的 state 和结果：
 *  'invalid' 不在可猜范围内 / 'boom' 踩中炸弹 / 'low' 猜小了 / 'high' 猜大了
 */
export function guess(state, n) {
  if (state.over) return { state, result: 'invalid' };
  if (!Number.isInteger(n) || n <= state.low || n >= state.high) {
    return { state, result: 'invalid' };
  }
  const turns = state.turns + 1;
  if (n === state.bomb) return { state: { ...state, turns, over: true }, result: 'boom' };
  if (n < state.bomb) return { state: { ...state, turns, low: n }, result: 'low' };
  return { state: { ...state, turns, high: n }, result: 'high' };
}

/** 还剩几个数字可以猜。只剩 1 个时下一位必中。 */
export function remaining(state) {
  return state.high - state.low - 1;
}
