// 随机数工具。所有游戏逻辑都通过注入的 rng 取随机数，方便测试和服务端复现。
// 纯 JS，不依赖 DOM，可直接用于 uni-app / 微信小程序 / Node。

/** 可复现的伪随机数发生器（mulberry32）。不传 seed 时用 Math.random。 */
export function createRng(seed) {
  if (seed === undefined || seed === null) return Math.random;
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** [min, max] 闭区间整数。 */
export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** Fisher–Yates 洗牌，返回新数组。 */
export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 不重复抽牌的牌堆：抽完自动重洗。 */
export function createDeck(items, rng = Math.random) {
  let pile = shuffle(rng, items);
  return {
    draw() {
      if (pile.length === 0) pile = shuffle(rng, items);
      return pile.pop();
    },
    get remaining() {
      return pile.length;
    },
  };
}
