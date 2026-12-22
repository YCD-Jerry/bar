// 谁是卧底：平民拿同一个词，卧底拿相近的词，白板什么都没有。轮流描述，投票出局。
import { shuffle } from './rng.js';

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 12;

/** 推荐配置：人数越多卧底越多，8 人以上加 1 个白板。 */
export function recommendedSetup(playerCount) {
  const undercovers = playerCount >= 9 ? 3 : playerCount >= 6 ? 2 : 1;
  const blanks = playerCount >= 8 ? 1 : 0;
  return { undercovers, blanks };
}

/**
 * 发牌。pair 是 [平民词, 卧底词]，会随机决定哪个词给平民。
 * @returns {{players:{role:'civilian'|'undercover'|'blank', word:string, alive:boolean}[], civilianWord:string, undercoverWord:string}}
 */
export function deal({ playerCount, pair, undercovers = undefined, blanks = undefined, rng = Math.random }) {
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
    throw new RangeError(`人数必须在 ${MIN_PLAYERS} 到 ${MAX_PLAYERS} 之间`);
  }
  const rec = recommendedSetup(playerCount);
  const u = undercovers ?? rec.undercovers;
  const b = blanks ?? rec.blanks;
  if (u < 1 || u + b >= playerCount / 2) throw new RangeError('卧底和白板加起来必须少于一半人数');
  const [civilianWord, undercoverWord] = rng() < 0.5 ? pair : [pair[1], pair[0]];
  const roles = [
    ...Array(u).fill('undercover'),
    ...Array(b).fill('blank'),
    ...Array(playerCount - u - b).fill('civilian'),
  ];
  const players = shuffle(rng, roles).map((role) => ({
    role,
    word: role === 'civilian' ? civilianWord : role === 'undercover' ? undercoverWord : '',
    alive: true,
  }));
  return { players, civilianWord, undercoverWord };
}

/** 投出一名玩家，返回新 state。 */
export function eliminate(state, index) {
  const players = state.players.map((p, i) => (i === index ? { ...p, alive: false } : p));
  return { ...state, players };
}

/**
 * 判断胜负：
 *  卧底和白板全部出局 → 'civilians'
 *  存活的卧底+白板人数 ≥ 存活平民 → 'undercovers'
 *  否则 null（继续）
 */
export function winner(state) {
  const alive = state.players.filter((p) => p.alive);
  const bad = alive.filter((p) => p.role !== 'civilian').length;
  const good = alive.length - bad;
  if (bad === 0) return 'civilians';
  if (bad >= good) return 'undercovers';
  return null;
}
