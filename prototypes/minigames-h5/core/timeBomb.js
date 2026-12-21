// 定时炸弹：看题接龙、说完把手机传给下一位，引线长度没人知道，炸在谁手里谁喝。
import { randInt } from './rng.js';

export const FUSE_PRESETS = {
  short: { minMs: 10000, maxMs: 25000, label: '短引线' },
  normal: { minMs: 20000, maxMs: 45000, label: '标准' },
  long: { minMs: 40000, maxMs: 80000, label: '长引线' },
};

export function createFuse(preset = 'normal', rng = Math.random) {
  const p = FUSE_PRESETS[preset] ?? FUSE_PRESETS.normal;
  return randInt(rng, p.minMs, p.maxMs);
}

/**
 * 滴答间隔：越接近爆炸越快，但加了下限和抖动范围，光听节奏猜不准。
 * @param {number} ratio 已燃烧比例 0~1
 */
export function tickIntervalMs(ratio) {
  const r = Math.min(1, Math.max(0, ratio));
  return Math.round(900 - 720 * r * r);
}
