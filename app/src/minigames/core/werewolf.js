// 狼人杀：一台手机主持整局。两种开法共用这套规则：
//   有法官：一个人拿着手机照着念，手机负责记账和判定。
//   没法官：天黑后手机传一圈，每个人都要点一下，谁有身份看不出来。女巫得先知道谁倒下才能用药，传一圈做不到，默认换成守卫。
// state 是纯 JSON，可以直接存本机，退出去还能接着打。每个函数都返回新 state，不改旧的，撤回一步就是换回上一份。
import { shuffle } from './rng.js';

export const WOLF_MIN = 6;
export const WOLF_MAX = 12;
/** 好人里有技能的身份。前三个夜里要睁眼。 */
/** @type {Role[]} */
export const GODS = ['guard', 'witch', 'seer', 'hunter', 'idiot', 'knight'];
/** 狼队里有技能的身份：狼王被投出去、被带走或自刀时能带走一个人，白狼王自爆时能带走一个人。 */
/** @type {Role[]} */
export const WOLF_KINGS = ['king', 'white'];
export const isWolf = (role) => role === 'wolf' || WOLF_KINGS.includes(role);

/**
 * @typedef {'wolf'|'king'|'white'|'villager'|'seer'|'witch'|'hunter'|'guard'|'idiot'|'knight'} Role
 * @typedef {{ role: Role, alive: boolean, flipped: boolean }} Player
 * @typedef {{ wolves: number, roles: Role[] }} Board wolves 是普通狼人的人数，roles 是有技能的身份，剩下的都是平民
 * @typedef {{
 *   side: boolean, sheriff: boolean, open: boolean, pk: boolean,
 *   selfSave: 'first'|'always'|'never', words: 'first'|'day'|'all'|'none',
 *   doubleDies: boolean, repeatGuard: boolean, twoPotions: boolean, poisonedShot: boolean
 * }} Rules
 * @typedef {{ wolf: number|null, guard: number|null, save: boolean, poison: number|null, check: number|null, picks: Record<number, number|null> }} Tonight
 * @typedef {'shoot'|'badge'|'words'} Todo
 * @typedef {'deal'|'night'|'sheriff'|'dawn'|'speech'|'vote'|'flip'|'peace'|Todo|'over'} Phase
 * @typedef {{ type: string, n: number, seat?: number|null, to?: number|null, deaths?: number[], night?: Tonight }} Entry
 * @typedef {{
 *   judge: boolean, board: Board, rules: Rules, players: Player[], phase: Phase, n: number, cursor: number,
 *   tonight: Tonight, guarded: number|null, potions: { save: boolean, poison: boolean }, dueled: boolean,
 *   lead: number, dir: 1|-1, sheriff: number|null, deaths: number[], pk: number[]|null, queue: { type: Todo, seat: number }[],
 *   next: 'speech'|'night', from: 'night'|'day', log: Entry[], winner: 'good'|'wolves'|null
 * }} Game
 */

/**
 * 默认规则。专业模式里每一条都能改。
 * @type {(count: number) => Rules}
 */
export const wolfRules = (count) => ({
  side: count >= 9, // true 屠边，false 屠城
  sheriff: false, // 选警长
  open: false, // 出局就亮身份
  pk: true, // 平票再说一轮重新投，关掉就直接没人出局
  selfSave: 'first', // 女巫能不能救自己
  words: 'first', // 遗言：first 是第一夜和白天，day 只有白天
  doubleDies: true, // 守卫和解药用在同一个人身上，还是死
  repeatGuard: false, // 守卫能不能连着两晚守同一个人
  twoPotions: false, // 女巫能不能一晚用两瓶药
  poisonedShot: false, // 猎人和狼王被毒死还能不能开枪
});

/**
 * 推荐板子。9 人是预女猎，12 人是预女猎白，和常见的标准局一致。
 * @returns {Board}
 */
export function wolfBoard(count, judge = true) {
  const roles = ['seer', judge ? 'witch' : 'guard'];
  if (count >= 7) roles.push('hunter');
  if (count >= 12) roles.push('idiot');
  return { wolves: count >= 11 ? 4 : count >= 8 ? 3 : 2, roles: /** @type {Role[]} */ (roles) };
}
export const villagers = (count, board) => count - board.wolves - board.roles.length;
export const packSize = (board) => board.wolves + board.roles.filter(isWolf).length;

/** 板子能不能开：返回 null 表示可以，否则是原因。 */
export function boardProblem(count, board, judge = true) {
  if (!judge && board.roles.includes('witch')) return 'witch';
  if (packSize(board) < 1) return 'nowolf';
  if (packSize(board) * 2 >= count) return 'wolves';
  if (villagers(count, board) < 1) return 'villagers';
  return null;
}

const emptyNight = () => ({ wolf: null, guard: null, save: false, poison: null, check: null, picks: {} });

/**
 * 发牌。
 * @returns {Game}
 */
export function wolfDeal({ count, judge = true, board = wolfBoard(count, judge), rules = {}, rng = Math.random }) {
  if (count < WOLF_MIN || count > WOLF_MAX) throw new RangeError(`人数必须在 ${WOLF_MIN} 到 ${WOLF_MAX} 之间`);
  const problem = boardProblem(count, board, judge);
  if (problem) throw new RangeError(`这个板子开不了：${problem}`);
  const roles = [...Array(board.wolves).fill('wolf'), ...board.roles, ...Array(villagers(count, board)).fill('villager')];
  const game = {
    judge, board, rules: { ...wolfRules(count), ...rules },
    players: shuffle(rng, roles).map((role) => ({ role, alive: true, flipped: false })),
    phase: 'deal', n: 0, cursor: 0, tonight: emptyNight(), guarded: null, potions: { save: true, poison: true }, dueled: false,
    lead: 0, dir: 1, sheriff: null, deaths: [], pk: null, queue: [], next: 'speech', from: 'night', log: [], winner: null,
  };
  // 没法官时，看身份和第一夜在同一圈里做完，少传一圈
  return judge ? game : nightfall(game);
}

/** @type {(g: Game) => number[]} */
export const aliveSeats = (g) => g.players.flatMap((p, i) => (p.alive ? [i] : []));
/**
 * 拿这个身份的座位，出局的也算。role 传 'wolf' 时是整个狼队。
 * @type {(g: Game, role: Role) => number[]}
 */
export const seatsOf = (g, role) => g.players.flatMap((p, i) => ((role === 'wolf' ? isWolf(p.role) : p.role === role) ? [i] : []));
const note = (g, type, more = {}) => ({ ...g, log: [...g.log, { type, n: g.n, ...more }] });

export function nightfall(g) {
  return { ...g, phase: 'night', n: g.n + 1, cursor: 0, tonight: emptyNight(), deaths: [], pk: null };
}

/**
 * 今晚的步骤。有法官时是要叫醒的身份，出局的身份也照样叫，不然等于告诉大家他死了；没法官时是还活着的座位。
 * @returns {{ role: Role, seat: number|null }[]} 法官局里 seat 是这个身份还活着的人，没有就是 null
 */
export function nightSteps(g) {
  if (!g.judge) return aliveSeats(g).map((seat) => ({ role: isWolf(g.players[seat].role) ? 'wolf' : g.players[seat].role, seat }));
  return /** @type {Role[]} */ (['guard', 'wolf', 'witch', 'seer'])
    .filter((r) => seatsOf(g, r).length)
    .map((role) => ({ role, seat: seatsOf(g, role).find((i) => g.players[i].alive) ?? null }));
}

/** 这个身份今晚能不能选这个人。 */
export function canPick(g, role, seat, target) {
  if (!g.players[target]?.alive) return false;
  if (role === 'guard') return g.rules.repeatGuard || target !== g.guarded;
  if (role === 'wolf') return true; // 可以自刀
  return target !== seat;
}

/** 狼队今晚的目标：听多数的，票数一样听最后一个拿到手机的狼。 */
export function packTarget(g) {
  const picks = seatsOf(g, 'wolf').map((i) => g.tonight.picks[i]).filter((x) => x !== undefined && x !== null);
  const votes = (x) => picks.filter((p) => p === x).length;
  return picks.reduce((best, x) => (best === null || votes(x) >= votes(best) ? x : best), /** @type {number|null} */ (null));
}

/** 能不能救今晚倒下的人：药还在，倒下的是女巫自己时看规则。 */
export function canSave(g) {
  const { wolf } = g.tonight;
  if (!g.potions.save || wolf === null) return false;
  const { selfSave } = g.rules;
  return g.players[wolf].role !== 'witch' || selfSave === 'always' || (selfSave === 'first' && g.n === 1);
}

/** 记下夜里的一个动作，并走到下一步。choice: { target } 或女巫的 { save, poison }。
 * @param {Game} g
 * @param {{ target?: number|null, save?: boolean, poison?: number|null }} [choice]
 */
export function nightAct(g, { target = null, save = false, poison = null } = {}) {
  const step = nightSteps(g)[g.cursor];
  if (!step) throw new Error('今晚没有下一步了');
  const { role, seat } = step;
  let tonight = { ...g.tonight };
  if (seat !== null) {
    if (target !== null && !canPick(g, role, seat, target)) throw new Error('不能选这个人');
    if (role === 'witch') {
      if (save && !canSave(g)) throw new Error('解药用不了');
      if (poison !== null && ((save && !g.rules.twoPotions) || !g.potions.poison || !canPick(g, role, seat, poison))) throw new Error('毒药用不了');
      tonight = { ...tonight, save, poison };
    } else if (role === 'seer') tonight.check = target;
    else if (role === 'guard') tonight.guard = target;
    else if (role === 'wolf' && g.judge) tonight.wolf = target;
    if (!g.judge) {
      tonight.picks = { ...tonight.picks, [seat]: target };
      tonight.wolf = packTarget({ ...g, tonight });
    }
  }
  return { ...g, tonight, cursor: g.cursor + 1 };
}

/** 所有人都动完了。第一天要选警长的话，先选警长再公布昨晚的事。 */
export function endNight(g) {
  return g.rules.sheriff && g.n === 1 ? { ...g, phase: 'sheriff' } : dawn(g);
}
export function electSheriff(g, seat) {
  return dawn(note({ ...g, sheriff: seat }, 'sheriff', { seat }));
}

/** 天亮结算。守住或救下就没事；两样同时用在一个人身上，看规则。 */
function dawn(g) {
  const { wolf, guard, save, poison } = g.tonight;
  const dead = new Map();
  const guarded = wolf !== null && guard === wolf;
  if (wolf !== null && (guarded && save ? g.rules.doubleDies : !guarded && !save)) dead.set(wolf, 'wolf');
  if (poison !== null) dead.set(poison, 'poison');
  const deaths = [...dead.keys()].sort((a, b) => a - b);
  let next = note({ ...g, guarded: guard, deaths, from: 'night', next: 'speech', potions: { save: g.potions.save && !save, poison: g.potions.poison && poison === null } }, 'night', { night: g.tonight, deaths });
  for (const seat of deaths) next = kill(next, seat, dead.get(seat));
  // 狼刀在先：夜里狼人已经达成条件，就算最后一只狼同时中毒也是狼人赢
  const winner = wolfWinner(next, true);
  return winner ? { ...next, phase: 'over', queue: [], winner } : { ...next, phase: 'dawn' };
}

/** 出局，并排好后面要办的事：开枪、交警徽、说遗言。 */
function kill(g, seat, cause) {
  const players = g.players.map((p, i) => (i === seat ? { ...p, alive: false } : p));
  const { role } = g.players[seat];
  /** @type {Todo[]} */
  const todo = [];
  // 猎人和狼王倒下时开枪，自爆和被骑士戳穿的不行；白狼王只有自爆时行
  if ((role === 'hunter' || role === 'king') && !['boom', 'duel'].includes(cause) && (cause !== 'poison' || g.rules.poisonedShot)) todo.push('shoot');
  if (role === 'white' && cause === 'boom') todo.push('shoot');
  if (g.sheriff === seat) todo.push('badge');
  const { words } = g.rules;
  const day = g.from === 'day';
  if (!['boom', 'duel'].includes(cause) && (words === 'all' || (words === 'day' && day) || (words === 'first' && (day || g.n === 1)))) todo.push('words');
  return { ...g, players, queue: [...g.queue, ...todo.map((type) => ({ type, seat }))] };
}

/** 往下走：先把排着的事办完，再看有没有分出胜负，最后进发言或者天黑。 */
export function proceed(g) {
  const winner = g.queue.some((q) => q.type === 'shoot') ? null : wolfWinner(g);
  if (winner) return { ...g, phase: 'over', queue: [], winner };
  if (g.queue.length) return { ...g, phase: g.queue[0].type };
  if (g.next === 'night') return nightfall(g);
  return g.from === 'day' ? { ...g, phase: 'speech' } : { ...g, phase: 'speech', cursor: 0, from: 'day', lead: leader(g) };
}
/** 从谁旁边开始说。有警长就是警长，最后说；没警长是昨晚倒下的人；没人倒下就从一号开始，每天往后挪一位。定下来就不变，免得说到一半顺序乱了。 */
function leader(g) {
  if (g.sheriff !== null && g.players[g.sheriff].alive) return g.sheriff;
  return g.deaths[0] ?? (g.n - 2 + g.players.length) % g.players.length;
}
const done = (g) => ({ ...g, queue: g.queue.slice(1) });

/** @type {(g: Game, target: number|null) => Game} */
export function shoot(g, target) {
  const { seat } = g.queue[0];
  if (target !== null && !g.players[target].alive) throw new Error('这个人已经出局了');
  const next = note(done(g), 'shoot', { seat, to: target });
  return proceed(target === null ? next : kill(next, target, 'shot'));
}
/** 交警徽，to 为 null 就是撕掉。 */
export function passBadge(g, to) {
  return proceed(note({ ...done(g), sheriff: to }, 'badge', { seat: g.queue[0].seat, to }));
}
export const wordsDone = (g) => proceed(done(g));

/** 发言顺序。平票时只有平票的人说。 */
export function speakOrder(g) {
  const order = Array.from({ length: g.players.length }, (_, i) => (g.lead + g.dir * (i + 1) + g.players.length * 2) % g.players.length);
  return (g.pk || order).filter((i) => g.players[i].alive);
}
export const toVote = (g) => ({ ...g, phase: 'vote' });
/**
 * 能被投的人。白痴翻过牌就不会再被投出去。
 * @type {(g: Game) => number[]}
 */
export const votable = (g) => (g.pk || aliveSeats(g)).filter((i) => !g.players[i].flipped);
/**
 * 能投票的人：白痴翻牌后没有票，平票的人自己也不投。
 * @type {(g: Game) => number[]}
 */
export const voters = (g) => aliveSeats(g).filter((i) => !g.players[i].flipped && !g.pk?.includes(i));

/** 平票。第一次让平票的人再说一轮重新投；再平，今天没人出局。 */
export function tie(g, seats) {
  if (g.pk || !g.rules.pk || !seats || seats.length < 2) return { ...note(g, 'tie'), phase: 'peace', next: 'night', pk: null };
  return { ...note(g, 'pk'), phase: 'speech', cursor: 0, pk: [...seats].sort((a, b) => a - b) };
}
export function exile(g, seat) {
  if (!votable(g).includes(seat)) throw new Error('不能投这个人');
  const next = /** @type {Game} */ ({ ...g, from: 'day', next: 'night', pk: null });
  if (g.players[seat].role === 'idiot') {
    return { ...note(next, 'flip', { seat }), phase: 'flip', deaths: [seat], players: g.players.map((p, i) => (i === seat ? { ...p, flipped: true } : p)) };
  }
  return proceed(kill(note(next, 'exile', { seat }), seat, 'vote'));
}
/** 狼人自爆：发言停下，直接天黑。不是狼人就返回 null。 */
export function boom(g, seat) {
  const p = g.players[seat];
  if (!p.alive || !isWolf(p.role)) return null;
  return proceed(kill(note({ ...g, from: 'day', next: 'night', pk: null }, 'boom', { seat }), seat, 'boom'));
}

/** 骑士白天翻牌，和一个人决斗：对方是狼，对方出局，直接天黑；不是狼，骑士出局，接着发言。一局一次。骑士不在场就返回 null。 */
export function duel(g, target) {
  const knight = seatsOf(g, 'knight').find((i) => g.players[i].alive);
  if (knight === undefined || g.dueled || target === knight || !g.players[target].alive) return null;
  const hit = isWolf(g.players[target].role);
  const next = note({ ...g, dueled: true, from: 'day' }, 'duel', { seat: knight, to: target });
  if (hit) return proceed(kill({ ...next, next: 'night', pk: null }, target, 'duel'));
  // 骑士走了，后面的人往前补一位，已经说到哪儿不能乱
  const order = speakOrder(g);
  const spoken = order.slice(0, g.cursor).filter((i) => i !== knight).length;
  const left = g.pk?.filter((i) => i !== knight) ?? null;
  return proceed(kill({ ...next, next: 'speech', cursor: spoken, pk: left?.length ? left : null }, knight, 'duel'));
}

/**
 * 胜负。狼人全出局，好人赢。屠边：平民全出局或神职全出局，狼人赢；屠城：好人全出局才算。
 * wolvesFirst 用在天亮结算，两边同时达成时算狼人赢。
 * @returns {'good'|'wolves'|null}
 */
export function wolfWinner(g, wolvesFirst = false) {
  const left = (test) => g.players.some((p) => p.alive && test(p.role));
  const good = !left(isWolf);
  const townDown = !left((r) => r === 'villager');
  const godsDown = !left((r) => r !== 'villager' && !isWolf(r));
  const wolves = g.rules.side && g.board.roles.some((r) => !isWolf(r)) ? townDown || godsDown : townDown && godsDown;
  if (wolves && (wolvesFirst || !good)) return 'wolves';
  return good ? 'good' : null;
}

/** 没法官的局里，普通人夜里点的是“最怀疑谁”。收局时挑出直觉最准的一位。 */
export function sharpest(g) {
  const nights = g.log.flatMap((e) => (e.type === 'night' && e.night ? [e.night.picks] : []));
  const rows = g.players.flatMap((p, seat) => {
    if (isWolf(p.role) || ['seer', 'guard'].includes(p.role)) return [];
    const picks = nights.map((x) => x[seat]).filter((x) => x !== undefined && x !== null);
    return [{ seat, hits: picks.filter((x) => isWolf(g.players[x].role)).length, total: picks.length }];
  });
  const best = rows.sort((a, b) => b.hits - a.hits || a.total - b.total)[0];
  return best?.hits ? best : null;
}
