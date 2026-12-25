// 后台试用版的假数据。只在 VITE_DEMO=1 的构建里生效，正式构建不会打包这个文件。
// 所有店名和人名都写成“示例”，不要放真实信息。数据只在内存里，刷新就复原。
import { ROLE_LABEL, ROLE_PERMS, AdminRole, Perm } from '../../../server/src/common/permissions';

type Row = Record<string, any>;
const DAY = 86_400_000;
const QUOTE = 10000;
const FEE = 3800;
const now = Date.now();
/** 上海时间：今天往后 d 天的 h 点 */
const at = (d: number, h: number, m = 0) => {
  const sh = new Date(now + 8 * 3_600_000);
  return new Date(Date.UTC(sh.getUTCFullYear(), sh.getUTCMonth(), sh.getUTCDate() + d, h - 8, m)).toISOString();
};
const dayOf = (iso: string) => new Date(new Date(iso).getTime() + 8 * 3_600_000).toISOString().slice(0, 10);
/** 固定种子的随机数，每次打开看到的数据都一样 */
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
const pick = <T>(a: T[]) => a[int(0, a.length - 1)];
const before = (iso: string, ms: number) => new Date(Math.min(new Date(iso).getTime() - ms, now - int(1, 50) * 60_000)).toISOString();

// ---------- 造数据 ----------
const bars: Row[] = [
  ['A', '黄浦', '夜店', 31.222, 121.476], ['B', '静安', '精酿', 31.231, 121.45], ['C', '徐汇', '清吧', 31.208, 121.446], ['D', '长宁', 'Livehouse', 31.213, 121.42],
  ['E', '浦东', '露天', 31.236, 121.504], ['F', '黄浦', '威士忌', 31.219, 121.468], ['G', '静安', '夜店', 31.226, 121.455], ['H', '杨浦', '精酿', 31.299, 121.514],
].map(([n, district, tag, lat, lng], i) => ({
  id: i + 1, name: `示例酒吧 ${n}`, district, address: `示例路 ${(i + 1) * 18} 号`, lat, lng, tags: [tag], avgPrice: (12 + i * 3) * 1000,
  openHours: '20:00-02:00', coverUrl: '', description: '', partnered: i < 6, showOnMap: true,
}));

const users: Row[] = Array.from({ length: 180 }, (_, i) => ({
  id: i + 1, nickname: `示例酒友 ${i + 1}`, phone: `138****${String(1000 + i * 37).slice(-4)}`, role: 'user', adminRole: null, banned: i === 120,
  createdAt: new Date(now - (180 - i) * 0.2 * DAY - 3_600_000).toISOString(), lastActiveAt: new Date(now - rnd() ** 3 * 12 * DAY).toISOString(),
}));
const userOf = (id: number) => users.find((u) => u.id === id)!;
Object.values(AdminRole).forEach((r, i) => Object.assign(users[i], { nickname: `示例${ROLE_LABEL[r]}`, role: 'admin', adminRole: r, lastActiveAt: at(0, 0) }));
users[0].phone = '11111111111';

const organizers: Row[] = '甲乙丙丁戊己庚辛壬'.split('').map((n, i) => {
  const status = i < 6 ? 'approved' : i < 8 ? 'pending' : 'rejected';
  const user = users[10 + i];
  Object.assign(user, { nickname: `示例局头 ${n}`, role: status === 'approved' ? 'organizer' : 'user' });
  return { id: i + 1, userId: user.id, user, barId: (i % 6) + 1, bar: bars[i % 6], realName: `示例${n}`, wechatId: `sample_${i + 1}`, status, createdAt: at(i < 6 ? -34 + i : -1, 15, i * 7) };
});

const TITLES = ['周末电音局', '下班先喝一杯', '生日局求捧场', '骰子高手桌', '周五不回家', '新朋友破冰局', '看球拼一桌', '威士忌慢慢喝'];
const parties: Row[] = [];
const orders: Row[] = [];
for (let i = 0; i < 46; i++) {
  const day = i < 38 ? -29 + Math.floor(i * 0.77) : [0, 0, 0, 1, 1, 2, 2, 3][i - 38];
  const max = pick([8, 8, 10, 12]);
  const min = max - 3;
  const org = organizers[i % 6];
  const status = day < 0 ? (i % 8 === 5 ? 'cancelled' : 'finished') : day === 0 ? (i === 40 ? 'full' : 'confirmed') : 'open';
  const paid = status === 'cancelled' ? int(2, 4) : status === 'open' ? int(2, min) : status === 'full' ? max : int(min, max);
  const startAt = at(day, 22);
  const p: Row = {
    id: i + 1, organizerId: org.id, organizer: org, barId: org.barId, bar: org.bar, title: TITLES[i % 8], tableType: '卡座', tableCost: pick([60000, 80000, 80000, 100000]),
    userPrice: QUOTE + FEE, organizerPrice: QUOTE, minPeople: min, maxPeople: max, joinedCount: paid, paidCount: paid, startAt, deadlineAt: at(day, 20), status,
    createdAt: before(startAt, (day > 0 ? day + 1 : 3) * DAY - int(0, 6) * 3_600_000),
  };
  parties.push(p);
  for (let k = 0; k < paid; k++) {
    const u = users[20 + ((i * 11 + k * 7) % 158)];
    const paidAt = before(startAt, 3 * 3_600_000 + rnd() * 1.8 * DAY);
    const met = status === 'finished' && k % 9 !== 8;
    orders.push({
      user: u, userId: u.id, partyId: p.id, party: p, amount: QUOTE + FEE, organizerAmount: QUOTE, platformAmount: FEE,
      status: status === 'finished' ? 'completed' : status === 'cancelled' ? 'refunded' : 'paid', paidAt, createdAt: paidAt, updatedAt: status === 'cancelled' ? at(day, 20) : paidAt,
      arriveAt: at(day, 22 + (k % 2)), arrivedAt: met ? at(day, 21 + (k % 2), 50 + (k % 9)) : null, verifiedAt: met ? at(day, 22 + (k % 2), 1 + (k % 9)) : null, refundReason: status === 'cancelled' ? '人没凑齐，自动取消' : null, refundError: null,
    });
  }
}
orders.sort((a, b) => a.paidAt.localeCompare(b.paidAt));
orders.forEach((o, i) => Object.assign(o, { id: i + 1, orderNo: `DEMO${dayOf(o.paidAt).replace(/-/g, '')}${String(i + 1).padStart(4, '0')}` }));
// 两笔还没付钱、一笔退款卡住，方便看这些状态
for (const [o, status] of [[orders.at(-2)!, 'pending'], [orders.at(-5)!, 'pending'], [orders.at(-9)!, 'refunding']] as const) {
  o.status = status;
  if (status === 'pending') { o.paidAt = null; o.party.paidCount--; }
  else { o.refundError = '示例：支付渠道暂时没有回应'; o.party.paidCount--; o.party.joinedCount--; }
}

const done = orders.filter((o) => o.status === 'completed');
const afterSales: Row[] = ([
  ['no_seat', '到店以后说位子已经给别人了，在门口等了半小时。', 'open', null, -2], ['overcharge', '入座后又要每人加 100 元开台费，局里没写。', 'open', null, -6], ['not_as_described', '写的是含一瓶洋酒，到了变成一打啤酒。', 'open', null, -11],
  ['no_seat', '找不到接人的局头，电话也没人接。', 'resolved', '核实后全额退款，已提醒局头。', -60], ['other', '我想改到第二天来。', 'rejected', '开场后不能改期，已和客人说明。', -90],
] as const).map(([category, content, status, resolution, n], i) => {
  const o = done.at(n)!;
  if (i === 0 || i === 3) Object.assign(o, { arrivedAt: o.arriveAt, verifiedAt: null });
  if (i === 3) Object.assign(o, { status: 'refunded', refundReason: '售后退款' });
  return { id: 5 - i, orderId: o.id, order: o, userId: o.userId, category, content, images: null, status, resolution, createdAt: before(at(i < 3 ? 0 : -8, 1 + i * 3), 0) };
});

const audit: Row[] = [];
const ip = '示例 IP';
const log = (adminId: number, action: string, body: Row, createdAt = new Date().toISOString()) => audit.unshift({ id: audit.length + 1, adminId, action, detail: { body }, ip, createdAt });
log(1, 'PUT /api/admin/admins/4', { adminRole: 'support' }, at(-12, 11, 20));
log(2, 'PUT /api/admin/organizers/6', { approve: true }, at(-9, 15, 5));
log(4, 'PUT /api/admin/after-sales/2', { status: 'resolved', resolution: '核实后全额退款，已提醒局头。', refund: false }, at(-7, 14, 42));
log(2, 'PUT /api/admin/users/121/ban', { banned: true }, at(-3, 17, 8));
log(2, 'POST /api/admin/bars', { name: '示例酒吧 H', district: '杨浦' }, at(-2, 16, 30));

// ---------- 看板 ----------
/** 每天的使用量：慢慢涨，周末高 */
const usage = Array.from({ length: 31 }, (_, i) => {
  const d = i - 30;
  const w = new Date(at(d, 12)).getUTCDay();
  const dau = Math.round((70 + i * 3.2) * (w === 5 || w === 6 ? 1.45 : 1) * (0.92 + rnd() * 0.16));
  return { day: dayOf(at(d, 12)), dau, launches: Math.round(dau * 1.7), pageViews: Math.round(dau * 6.4) };
});
const PAGES: Array<[string, number]> = [['pages/index/index', 0.27], ['pages/party/detail', 0.2], ['pages/games/games', 0.18], ['pages/map/map', 0.14], ['pages/mine/mine', 0.08], ['pages/bar/detail', 0.06], ['pages/order/detail', 0.04], ['organizer/home', 0.03]];
const EVENTS: Array<[string, number, number]> = [['page_view', 1, 1], ['app_launch', 0.27, 1], ['game_play', 0.21, 0.52], ['map_marker_tap', 0.12, 0.37], ['join_click', 0.05, 0.2], ['share', 0.04, 0.13]];
const isPaid = (o: Row) => ['paid', 'completed'].includes(o.status);
const sum = (a: Row[], k: string) => a.reduce((s, x) => s + x[k], 0);

function stats(what: string, from: string) {
  const days = usage.filter((u) => u.day > dayOf(from) || (now - +new Date(from) < 1.5 * DAY && u.day === dayOf(at(0, 12))));
  const inRange = (iso: string | null) => !!iso && iso >= from;
  const paid = orders.filter((o) => isPaid(o) && inRange(o.paidAt));
  const pageViews = sum(days, 'pageViews');
  const devices = Math.round(sum(days, 'dau') * (days.length > 20 ? 0.3 : days.length > 1 ? 0.48 : 1));
  const made = parties.filter((p) => inRange(p.createdAt));
  const refunded = orders.filter((o) => o.status === 'refunded' && inRange(o.updatedAt));
  const people = (list: Row[]) => new Set(list.map((o) => o.userId)).size;
  if (what === 'overview') {
    const ok = made.filter((p) => ['confirmed', 'finished'].includes(p.status)).length;
    return {
      newUsers: users.filter((u) => inRange(u.createdAt)).length, totalUsers: users.length, activeDevices: devices, activeUsers: Math.round(Math.min(devices * 0.55, users.length * 0.9)), launches: sum(days, 'launches'), pageViews,
      paidOrders: paid.length, payingUsers: people(paid), gmv: sum(paid, 'amount'), platformRevenue: sum(paid, 'platformAmount'), organizerPayout: sum(paid, 'organizerAmount'),
      refundOrders: refunded.length, refundAmount: sum(refunded, 'amount'), partiesCreated: made.length, partySuccessRate: made.length ? ok / made.length : 0,
      pendingOrganizers: organizers.filter((o) => o.status === 'pending').length, openAfterSales: afterSales.filter((t) => t.status === 'open').length,
    };
  }
  if (what === 'daily') return days.map((d) => { const o = paid.filter((x) => dayOf(x.paidAt) === d.day); return { ...d, paidOrders: o.length, gmv: sum(o, 'amount'), platformRevenue: sum(o, 'platformAmount') }; });
  if (what === 'pages') return PAGES.map(([page, s]) => ({ page, pv: Math.round(pageViews * s), uv: Math.round(devices * Math.min(0.96, s * 3)) }));
  if (what === 'events') return EVENTS.map(([event, s, d]) => ({ event, count: event === 'app_launch' ? sum(days, 'launches') : Math.round(pageViews * s), devices: Math.round(devices * d) }));
  if (what === 'funnel') {
    const tried = orders.filter((o) => inRange(o.createdAt));
    return [{ step: '访问', value: devices }, { step: '查看局详情', value: Math.max(Math.round(devices * 0.58), people(tried)) }, { step: '报名下单', value: people(tried) }, { step: '完成支付', value: people(tried.filter((o) => o.paidAt)) }];
  }
  return [['mp-weixin', 0.71], ['h5', 0.2], ['app', 0.09]].map(([platform, s]) => ({ platform, devices: Math.round(devices * (s as number)) }));
}

// ---------- 接口 ----------
class Refuse extends Error {}
const refuse = (m: string): never => { throw new Refuse(m); };
const page = (list: Row[], q: Row) => ({ list: list.slice(((q.page ?? 1) - 1) * 20, (q.page ?? 1) * 20), total: list.length });
const newest = (list: Row[]) => [...list].sort((a, b) => b.id - a.id);

/** 与服务端一致：钱退回去，人也从桌上下来 */
function refund(o: Row, reason: string) {
  if (!isPaid(o)) refuse('该订单当前状态不可退款');
  const live = ['open', 'full', 'confirmed'].includes(o.party.status);
  Object.assign(o, { status: 'refunded', refundReason: reason, updatedAt: new Date().toISOString() });
  if (live) { o.party.paidCount--; o.party.joinedCount--; if (o.party.status === 'full') o.party.status = 'open'; }
}

const ACCOUNT = { phone: '1'.repeat(11), code: '1'.repeat(6) };

function handle(method: string, url: string, token: string, b: Row, q: Row): unknown {
  if (url === '/auth/sms/send') return { sent: true, devCode: ACCOUNT.code };
  if (url === '/auth/sms/login') return b.phone === ACCOUNT.phone && b.code === ACCOUNT.code ? { token: 'demo:super' } : refuse('试用版只认测试账号：手机号 11 个 1，验证码 6 个 1');
  const role = (token.split(':')[1] || 'super') as AdminRole;
  const me = users[Object.values(AdminRole).indexOf(role)];
  const [, , what, id, act] = url.split('/');
  const write = method !== 'GET';
  if (what === 'me') return { ...me, adminRole: role, roleLabel: ROLE_LABEL[role], perms: ROLE_PERMS[role] };
  if (what === 'roles') return Object.values(AdminRole).map((r) => ({ role: r, label: ROLE_LABEL[r], perms: ROLE_PERMS[r] }));
  if (what === 'stats') return stats(id, q.from);
  if (what === 'audit-logs') return page(audit.map((l) => ({ ...l, adminName: userOf(l.adminId).nickname })), q);

  const run = (): unknown => {
    if (what === 'users') {
      if (!id) { const kw = (q.keyword ?? '').trim(); return page(newest(users).filter((u) => `${u.nickname}${u.phone}`.includes(kw)), q); }
      const u = userOf(+id);
      if (write) return Object.assign(u, { banned: b.banned });
      const mine = newest(orders.filter((o) => o.userId === u.id));
      const last = +new Date(u.lastActiveAt);
      return {
        user: u, organizer: organizers.find((o) => o.userId === u.id) ?? null, orders: mine, usageCount: 24 + ((u.id * 37) % 180), spent: sum(mine.filter(isPaid), 'amount'),
        recentEvents: PAGES.slice(0, 7).map(([p], i) => ({ createdAt: new Date(last - i * 95_000).toISOString(), event: i === 6 ? 'app_launch' : i === 2 ? 'game_play' : 'page_view', page: p, platform: u.id % 4 ? 'mp-weixin' : 'h5' })),
      };
    }
    if (what === 'admins') {
      if (!write) return users.filter((u) => u.role === 'admin');
      const u = users.find((x) => x.id === +id) ?? refuse('没有这个用户');
      if (u.id === me.id) refuse('不能修改自己的管理员角色');
      if (u.id <= 4) refuse('这四个示例管理员是换身份用的，试用版里先别动，换个用户 ID 试试');
      return Object.assign(u, { role: b.adminRole ? 'admin' : organizers.some((o) => o.userId === u.id && o.status === 'approved') ? 'organizer' : 'user', adminRole: b.adminRole });
    }
    if (what === 'bars') {
      if (!write) return newest(bars);
      if (id) return Object.assign(bars.find((x) => x.id === +id)!, b);
      if (!b.name) refuse('请填写酒吧名称');
      bars.push({ ...b, id: bars.length + 1 });
      return bars.at(-1);
    }
    if (what === 'organizers') {
      if (!write) return newest(organizers).filter((o) => !q.status || o.status === q.status);
      const o = organizers.find((x) => x.id === +id)!;
      o.status = b.approve ? 'approved' : 'rejected';
      if (o.user.role !== 'admin') o.user.role = b.approve ? 'organizer' : 'user';
      return o;
    }
    if (what === 'parties') {
      if (!write) return page(newest(parties).filter((p) => !q.status || p.status === q.status), q);
      const p = parties.find((x) => x.id === +id)!;
      p.status = 'cancelled';
      for (const o of orders.filter((x) => x.partyId === p.id)) isPaid(o) ? refund(o, '平台取消') : o.status === 'pending' && (o.status = 'cancelled');
      p.joinedCount = p.paidCount = 0;
      return p;
    }
    if (what === 'orders') {
      if (!write) return page(newest(orders).filter((o) => (!q.status || o.status === q.status) && o.orderNo.includes((q.keyword ?? '').trim())), q);
      const o = orders.find((x) => x.orderNo === id)!;
      if (act === 'refund' && url.endsWith('/retry')) Object.assign(o, { status: 'refunded', refundError: null, updatedAt: new Date().toISOString() });
      else refund(o, `平台退款：${b.reason}`);
      return o;
    }
    if (what === 'after-sales') {
      if (!write) return newest(afterSales).filter((t) => !q.status || t.status === q.status);
      const t = afterSales.find((x) => x.id === +id)!;
      if (b.refund) {
        if (!ROLE_PERMS[role].includes(Perm.ORDERS_REFUND)) refuse('退款需要财务或超级管理员权限');
        refund(t.order, `售后退款：${b.resolution}`);
      }
      return Object.assign(t, { status: b.status, resolution: b.resolution });
    }
    return refuse('试用版没有这个功能');
  };
  const out = run();
  if (write) log(me.id, `${method} /api${url}`, b);
  return out;
}

export async function demoRequest(method: string, url: string, token: string, body: unknown, query: Row = {}) {
  await new Promise((r) => setTimeout(r, 120));
  try {
    // 复制一份再给页面，避免页面改到底层数据
    return { code: 0, message: '', data: JSON.parse(JSON.stringify(handle(method, url, token, (body ?? {}) as Row, query) ?? null)) };
  } catch (e) {
    if (!(e instanceof Refuse)) console.error(e);
    return { code: 1, message: e instanceof Refuse ? e.message : '试用版出错了', data: null };
  }
}
