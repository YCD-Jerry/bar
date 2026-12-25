import { WOLF_MAX, WOLF_MIN, boardProblem, wolfBoard, wolfRules } from './core/index.js';

export type WolfRole = import('./core/werewolf.js').Role;
export type WolfGame = import('./core/werewolf.js').Game;
export interface WolfConfig {
  count: number;
  /** true 是有人当法官，false 是手机当法官 */
  judge: boolean;
  pro: boolean;
  board: import('./core/werewolf.js').Board;
  rules: import('./core/werewolf.js').Rules;
  /** 每人发言几秒，0 是不限时 */
  secs: number;
}
/** 牌局停在哪一屏。规则层只管到“今晚第几步”，这一步里看到第几屏由页面记。 */
export type WolfStep = 'pass' | 'card' | 'act' | 'result' | 'end' | 'dusk' | 'ask' | 'wake';
export interface WolfSave { g: WolfGame; step: WolfStep; seat: number; secs: number }

const GAME = 'zuju_wolf';
const CONFIG = 'zuju_wolf_config';

export const loadGame = () => (uni.getStorageSync(GAME) || null) as WolfSave | null;
export const saveGame = (s: WolfSave | null) => (s ? uni.setStorageSync(GAME, s) : uni.removeStorageSync(GAME));

export function loadConfig(): WolfConfig {
  const c = uni.getStorageSync(CONFIG) as WolfConfig | '';
  const fresh = { count: 8, judge: false, pro: false, board: wolfBoard(8, false), rules: wolfRules(8), secs: 60 };
  // 以后加了新规则，老设置里没有的那几条用默认值补上
  return c && c.count >= WOLF_MIN && c.count <= WOLF_MAX && !boardProblem(c.count, c.board, c.judge) ? { ...fresh, ...c, rules: { ...wolfRules(c.count), ...c.rules } } : fresh;
}
export const saveConfig = (c: WolfConfig) => uni.setStorageSync(CONFIG, c);
