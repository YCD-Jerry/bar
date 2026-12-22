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
])();
const user: User = { id: 3, nickname: '演示用户', phone: '138****0000', role: 'user', organizer: null } as User;
const orders: Order[] = [];
/** 示例局的英文版。真实的局是组局人自己写的，写什么显示什么，不翻译。 */
const DEMO_EN: Record<string, string> = {
  '示例酒吧 A': 'Sample Bar A', '示例酒吧 B': 'Sample Bar B', '示例酒吧 C': 'Sample Bar C', '示例酒吧 D': 'Sample Bar D', '示例路 88 号': '88 Sample Rd',
  周末电音局: 'Techno Weekend', '含 1 瓶洋酒和果盘，男女不限。': 'One bottle and a fruit platter included. Everyone welcome.',
  下班先喝一杯: 'After-work Beers', '精酿畅饮两小时，不劝酒。': 'Two hours of all-you-can-drink craft beer. Go at your own pace.',
  生日局求捧场: 'Birthday Table', '寿星请蛋糕，来的都是朋友。': "Cake's on the birthday host. Come make friends.",
  正门内服务台旁: 'By the front desk', 骰子高手桌: "Liar's Dice Pros", '会玩吹牛的来，输了不许赖。': 'Know how to bluff? Sit down. No sore losers.', 演示用户: 'Demo Guest',
};
const localize = (v: any): any =>
  lang.value === 'zh' ? v
  : typeof v === 'string' ? DEMO_EN[v] ?? v.replace(/^示例酒友 /, 'Sample Guest ').replace(/^示例玩家 /, 'Sample Player ')
  : Array.isArray(v) ? v.map(localize)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, localize(x)]))
  : v;
const wait = <T>(v: T) => new Promise<T>((r) => setTimeout(() => r(localize(v)), 120));

const met = new Set<number>(); // 演示：哪几桌的第一位已经接到
/** 组局人端：名单按座位数编出来，成本固定 800 元 */
const asOrganizer = (p: Party): Party => {
  const organizerPrice = p.quote!;
  const earned = p.paidCount * organizerPrice;
  const tableCost = p.tableCost ?? 80000;
  return {
    ...p, organizerPrice, tableCost, earned, breakEven: tableCost ? earned / tableCost : null,
    members: Array.from({ length: p.joinedCount }, (_, i) => ({ nickname: `示例酒友 ${i + 1}`, phone: `138****000${i}`, orderNo: `D${i}`, status: i < p.paidCount ? 'paid' : 'pending', arriveAt: p.slots?.[i % 3], ...(p.status === 'confirmed' && i < 2 ? { arrivedAt: at(0, 20), verifiedAt: met.has(p.id) || i ? at(0, 21) : null } : {}) } as const)),
  };
};
function demoOrganizer(what: string, id?: string, act?: string, data?: Record<string, any>) {
  if (what === 'apply') {
    user.organizer = { id: 1, status: 'approved', barId: Number(data?.barId) };
    return { status: 'approved' };
  }
  if (what === 'pricing') return { quote: 10000, quoteMax: 200000, serviceFee: 3800 };
  if (what === 'earnings') return { pending: 220000, available: 90000, withdrawn: 460000 };
  if (id) {
    const p = parties.find((x) => x.id === Number(id))!;
    if (act === 'pickup') {
      if (data?.orderNo) met.add(p.id);
      return { orderNo: 'D0', nickname: '示例酒友 1', arriveAt: p.slots?.[0] };
    }
    if (act) p.status = act === 'confirm' ? 'confirmed' : 'cancelled';
    return asOrganizer(p);
  }
  if (!data?.title) return parties.map(asOrganizer);
  const p = { ...party(parties.length + 5, parties[0].bar!, data.title, 0, data.minPeople, data.maxPeople, 0, data.description), ...data, userPrice: data.quote + 3800 } as Party;
  parties.unshift(p);
  return p;
}

export function demoRequest(method: string, url: string, data?: Record<string, any>): Promise<unknown> {
  const [, a, b, c] = url.split('/');
  if (a === 'organizer') return wait(demoOrganizer(b, c, url.split('/')[4], data));
  if (a === 'bars') {
    const all = parties.map((p) => p.bar!);
    return wait(b && b !== 'map' ? { ...all.find((x) => x.id === Number(b)), parties: parties.filter((p) => p.barId === Number(b) && ['open', 'full'].includes(p.status)) } : all);
  }
  if (a === 'auth') return wait(b === 'sms' && c === 'send' ? { sent: true, devCode: '000000' } : { token: 'demo', user });
  if (a === 'users') {
    if (method === 'PUT') Object.assign(user, data);
    return wait({ ...user });
  }
  if (a === 'parties') return wait(b ? { ...parties.find((p) => p.id === Number(b)) } : parties.filter((p) => !data?.district || p.bar?.district === data.district));
  if (a === 'orders' && method === 'POST' && !b) {
    const p = parties.find((x) => x.id === data?.partyId)!;
    p.joinedCount++; p.paidCount++; p.seatsLeft = p.maxPeople - p.joinedCount;
    if (!p.seatsLeft) p.status = 'full';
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
