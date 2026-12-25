// 演示版的假数据。只在 VITE_DEMO=1 的构建里生效，正式构建会被摇树去掉
// （靠 .env.production 里的空 VITE_DEMO 和下面的 PURE 标记，改动后请确认产物里搜不到“示例酒吧”）。
// 酒吧都写成"示例酒吧"，不要在这里放真实店名。
import { lang } from '@/utils/i18n';
import type { Bar, Order, Party, User } from './types';

const at = (days: number, h: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(h, 0, 0, 0);
  return d.toISOString();
};
const bar = (id: number, name: string, district: string): Bar => ({
  id, name, district, address: '示例路 88 号', lat: 31.23, lng: 121.47, coverUrl: '', tags: null, avgPrice: 20000,
  openHours: '20:00–02:00', description: null, partnered: true,
});
const party = (id: number, b: Bar, title: string, joined: number, min: number, max: number, days: number, description: string): Party => ({
  id, barId: b.id, bar: b, title, tableType: '卡座', userPrice: 13800, quote: 10000, serviceFee: 3800, minPeople: min, maxPeople: max, joinedCount: joined, paidCount: joined,
  seatsLeft: max - joined, startAt: at(days, 22), deadlineAt: at(days, 20), status: joined >= max ? 'full' : 'open', description,
  slots: [at(days, 22), at(days, 23), at(days + 1, 0)], meetPoint: '正门内服务台旁',
  members: Array.from({ length: joined }, () => ({})),
});
const parties: Party[] = /*#__PURE__*/ (() => [
  party(5, bar(1, '示例酒吧 A', '黄浦'), '周末电音局', 4, 6, 10, 0, '含 1 瓶洋酒和果盘，男女不限。'),
  party(6, bar(2, '示例酒吧 B', '静安'), '下班先喝一杯', 7, 6, 8, 0, '精酿畅饮两小时，不劝酒。'),
  party(7, bar(3, '示例酒吧 C', '徐汇'), '生日局求捧场', 3, 8, 12, 1, '寿星请蛋糕，来的都是朋友。'),
  party(8, bar(4, '示例酒吧 D', '长宁'), '骰子高手桌', 8, 6, 8, 2, '会玩吹牛的来，输了不许赖。'),
  party(9, bar(5, '示例酒吧 E', '浦东'), '江边吹吹风', 2, 4, 6, 1, '露台位，看得到对岸，聊天为主。'),
])();
/** 试玩版的测试管理员：手机号 11 个 1，验证码 6 个 1。进去就是一个用了一阵子的账号，有订单，组局人工作台也开着。 */
const ADMIN = { phone: '1'.repeat(11), code: '1'.repeat(6), token: 'demo-admin' };
const user: User = {} as User;
const orders: Order[] = [];
const demoOrder = (id: number, p: Party, more: Partial<Order>): Order => ({ id, orderNo: `DEMO${1000 + id}`, partyId: p.id, party: p, amount: p.userPrice, arriveAt: p.startAt, arrivedAt: null, verifiedAt: null, status: 'pending', payExpireAt: at(0, 23), paidAt: null, refundReason: null, ...more });
/** 换成哪个账号。刷新页面后内存会清空，所以每次打开都按本机存的登录状态再来一遍。 */
function signIn(token: string) {
  const admin = token === ADMIN.token;
  Object.assign(user, admin
    ? { id: 2, nickname: '管理员', phone: '111****1111', role: 'admin', organizer: { id: 1, status: 'approved', barId: 1 } }
    : { id: 3, nickname: '演示用户', phone: '138****0000', role: 'user', organizer: null });
  const past = (p: Party, days: number, status: Party['status']): Party => ({ ...p, startAt: at(days, 22), deadlineAt: at(days, 20), status });
  orders.splice(0, orders.length, ...(admin ? [
    demoOrder(3, parties[1], { status: 'paid', paidAt: at(-1, 21) }),
    demoOrder(2, past(parties[2], -6, 'finished'), { status: 'completed', paidAt: at(-8, 20), arrivedAt: at(-6, 22), verifiedAt: at(-6, 22) }),
    demoOrder(1, past(parties[3], -13, 'cancelled'), { status: 'refunded', paidAt: at(-14, 20) }),
  ] : []));
}
/** 示例局的英文版。真实的局是组局人自己写的，写什么显示什么，不翻译。 */
const DEMO_EN: Record<string, string> = {
  '示例酒吧 A': 'Sample Bar A', '示例酒吧 B': 'Sample Bar B', '示例酒吧 C': 'Sample Bar C', '示例酒吧 D': 'Sample Bar D', '示例酒吧 E': 'Sample Bar E', '示例路 88 号': '88 Sample Rd',
  周末电音局: 'Techno Weekend', '含 1 瓶洋酒和果盘，男女不限。': 'One bottle and a fruit platter included. Everyone welcome.',
  下班先喝一杯: 'After-work Beers', '精酿畅饮两小时，不劝酒。': 'Two hours of all-you-can-drink craft beer. Go at your own pace.',
  老地方见: 'The Usual Spot', 周五不回家: 'Friday, No Curfew', 看球拼一桌: 'Match Night',
  生日局求捧场: 'Birthday Table', '寿星请蛋糕，来的都是朋友。': "Cake's on the birthday host. Come make friends.",
  江边吹吹风: 'Riverside Breeze', '露台位，看得到对岸，聊天为主。': 'Terrace seats with a view across the river. Mostly just talking.',
  正门内服务台旁: 'By the front desk', 骰子高手桌: "Liar's Dice Pros", '会玩吹牛的来，输了不许赖。': 'Know how to bluff? Sit down. No sore losers.', 演示用户: 'Demo Guest', 管理员: 'Admin',
};
const localize = (v: any): any =>
  lang.value === 'zh' ? v
  : typeof v === 'string' ? DEMO_EN[v] ?? v.replace(/^示例酒友 /, 'Sample Guest ').replace(/^示例玩家 /, 'Sample Player ')
  : Array.isArray(v) ? v.map(localize)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localize(x)]))
  : v;
const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(localize(v)), 120));

/** 只在组局人工作台里出现的几桌：今晚已经成局、有人到了等着接的，和办完的、散了的 */
const hosted: Party[] = /*#__PURE__*/ (() => {
  const a = parties[0].bar!;
  const make = (id: number, title: string, joined: number, min: number, max: number, days: number, status: Party['status'], more: Partial<Party> = {}) => ({ ...party(id, a, title, joined, min, max, days, '含 1 瓶洋酒和果盘，男女不限。'), status, contactWechat: 'sample_host', ...more });
  return [make(101, '老地方见', 6, 5, 8, 0, 'confirmed', { offlineCount: 1 }), make(102, '周五不回家', 8, 6, 8, -6, 'finished'), make(103, '看球拼一桌', 0, 6, 10, -9, 'cancelled')];
})();
const seatsOf = (p: Party) => p.maxPeople - p.joinedCount - (p.offlineCount ?? 0);
/** 座位变了，招募中和满员跟着变 */
const reseat = (p: Party) => {
  p.seatsLeft = seatsOf(p);
  if (['open', 'full'].includes(p.status)) p.status = p.seatsLeft > 0 ? 'open' : 'full';
  return p;
};
const met = new Set<number>(); // 演示：哪几桌的第一位已经接到
/** 组局人端：名单按座位数编出来，成本固定 800 元 */
const asOrganizer = (p: Party): Party => {
  const organizerPrice = p.quote!;
  const earned = p.paidCount * organizerPrice;
  const tableCost = p.tableCost ?? 80000;
  return {
    ...p, contactWechat: p.contactWechat ?? 'sample_host', organizerPrice, tableCost, earned, breakEven: tableCost ? earned / tableCost : null,
    members: Array.from({ length: p.joinedCount }, (_, i) => ({ nickname: `示例酒友 ${i + 1}`, phone: `138****000${i}`, orderNo: `D${i}`, status: i < p.paidCount ? 'paid' : 'pending', arriveAt: p.slots?.[i % 3], ...(p.status === 'confirmed' && i < 2 ? { arrivedAt: at(0, 20), verifiedAt: met.has(p.id) || i ? at(0, 21) : null } : {}) } as const)),
  };
};
function demoOrganizer(what: string, id?: string, act?: string, data?: Record<string, any>) {
  if (what === 'apply') {
    user.organizer = { id: 1, status: 'approved', barId: Number(data?.barId) };
    return { status: 'approved' };
  }
  if (what === 'pricing') return { quote: 10000, quoteMax: 200000, serviceFee: 3800 };
  if (what === 'earnings') {
    const rows = [...hosted, ...parties].map((p) => ({ partyId: p.id, title: p.title, status: p.status, net: p.paidCount * p.quote!, refunded: p.id === 103 ? 30000 : 0, income: p.paidCount * p.quote! + (p.id === 103 ? 30000 : 0) })).filter((x) => x.income);
    const sum = (done: boolean) => rows.reduce((n, x) => n + ((x.status === 'finished') === done ? x.net : 0), 0);
    return { pending: sum(false), available: sum(true), withdrawn: 0, parties: rows };
  }
  if (id) {
    const p = [...hosted, ...parties].find((x) => x.id === Number(id))!;
    if (act === 'offline') {
      p.offlineCount = data!.count;
      return asOrganizer(reseat(p));
    }
    if (!act && data?.title) {
      Object.assign(p, data, { userPrice: data.quote + 3800 });
      return asOrganizer(reseat(p));
    }
    if (act === 'pickup') {
      if (data?.orderNo) met.add(p.id);
      return { orderNo: 'D0', nickname: '示例酒友 1', arriveAt: p.slots?.[0] };
    }
    if (act) p.status = act === 'confirm' ? 'confirmed' : 'cancelled';
    return asOrganizer(p);
  }
  if (!data?.title) return [...hosted, ...parties].map(asOrganizer);
  const p = { ...party(parties.length + 5, parties[0].bar!, data.title, 0, data.minPeople, data.maxPeople, 0, data.description), ...data, userPrice: data.quote + 3800 } as Party;
  parties.unshift(reseat(p));
  return p;
}

export function demoRequest(method: string, url: string, data?: Record<string, any>): Promise<unknown> {
  const [, a, b, c] = url.split('/');
  if (!user.id) signIn(uni.getStorageSync('zuju_token'));
  if (a === 'organizer') return wait(demoOrganizer(b, c, url.split('/')[4], data));
  if (a === 'bars') {
    const all = parties.map((p) => p.bar!);
    return wait(b && b !== 'map' ? { ...all.find((x) => x.id === Number(b)), parties: parties.filter((p) => p.barId === Number(b) && ['open', 'full'].includes(p.status)) } : all);
  }
  if (a === 'auth') {
    const admin = data?.phone === ADMIN.phone;
    const code = admin ? ADMIN.code : '000000';
    if (c === 'send') return wait({ sent: true, devCode: code });
    if (b === 'sms' && data?.code !== code) return Promise.reject(new Error('验证码错误或已过期'));
    const token = admin ? ADMIN.token : 'demo';
    signIn(token);
    return wait({ token, user });
  }
  if (a === 'users') {
    if (method === 'PUT') Object.assign(user, data);
    return wait({ ...user });
  }
  if (a === 'parties') return wait(b ? { ...parties.find((p) => p.id === Number(b)) } : parties.filter((p) => !data?.district || p.bar?.district === data.district));
  if (a === 'orders' && method === 'POST' && !b) {
    const p = parties.find((x) => x.id === data?.partyId)!;
    p.joinedCount++; p.paidCount++;
    reseat(p);
    const o: Order = { id: orders.length + 1, orderNo: `DEMO${1000 + orders.length}`, partyId: p.id, party: p, amount: p.userPrice, arriveAt: data?.arriveAt ?? p.startAt, arrivedAt: null, verifiedAt: null, status: 'pending', payExpireAt: at(0, 23), paidAt: null, refundReason: null };
    orders.unshift(o);
    return wait(o);
  }
  if (a === 'orders' && !b) return wait([...orders]);
  const order = orders.find((o) => url.includes(o.orderNo));
  if (order && c === 'pay') return wait({ provider: 'mock', params: {} });
  if (order && a === 'payments') { order.status = 'paid'; order.paidAt = new Date().toISOString(); }
  if (order && c === 'arrive') order.arrivedAt = new Date().toISOString();
  if (order && c === 'code') return wait({ code: String(Math.floor(Math.random() * 1e6)).padStart(6, '0'), partyId: order.partyId, refreshIn: 60, waitHintMin: 10 });
  // 演示版没有组局人，付完款就当成局了，好让人点「我到了」
  if (order && order.status === 'paid') Object.assign(order, { arriveOpensAt: at(-1, 0), contact: { phone: '13800000000', wechat: 'sample_host' }, party: { ...order.party!, status: 'confirmed' } });
  if (order && c === 'cancel') order.status = 'refunded';
  if (order) return wait({ ...order });
  if (a === 'games' && c === 'leaderboard') return wait([[0, '示例玩家 1', 31], [2, '示例玩家 2', 28], [5, '示例玩家 3', 24]].map(([userId, nickname, best]) => ({ userId, nickname, best })));
  return wait([]);
}
