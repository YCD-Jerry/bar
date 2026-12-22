/** 只有真实 MySQL + Redis 才能验证的行为：并发、时区、分布式锁。npm run test:e2e:mysql */
import { auth, boot } from './harness';
import { isMysql } from './env';
import { CacheService } from '../src/common/cache.service';
import { Order, Party, Payment, User } from '../src/entities';
import { OrdersService } from '../src/modules/orders/orders.service';

(isMysql ? describe : describe.skip)('MySQL + Redis', () => {
  let t: Awaited<ReturnType<typeof boot>>;
  let org: string;
  beforeAll(async () => {
    t = await boot();
    org = await t.organizer();
  });
  afterAll(() => t?.app.close());
  const party = (id: number) => t.ds.getRepository(Party).findOneByOrFail({ id });

  it('20 人同时抢 5 个座位，不超卖', async () => {
    const p = await t.party(org, 1, 5);
    const users = [];
    for (let i = 0; i < 20; i++) users.push(await t.login());
    const res = await Promise.all(users.map((u) => t.http.post('/api/orders').set(auth(u.token)).send({ partyId: p.id })));
    expect(res.map((r) => r.status).sort()).toEqual([...Array(5).fill(201), ...Array(15).fill(400)]);
    const after = await party(p.id);
    expect([after.joinedCount, after.status]).toEqual([5, 'full']);
    expect(await t.ds.getRepository(Order).countBy({ partyId: p.id })).toBe(5);

    // 5 人同时付款，每人的通知还重复到达
    const orders = await t.ds.getRepository(Order).findBy({ partyId: p.id });
    const svc = t.app.get(OrdersService);
    await Promise.all(orders.flatMap((o) => [svc.markPaid(o.orderNo, 'T', '{}'), svc.markPaid(o.orderNo, 'T', '{}'), svc.markPaid(o.orderNo, 'T', '{}')]));
    expect((await party(p.id)).paidCount).toBe(5);
    expect(await t.ds.getRepository(Payment).count()).toBe(5);
  });

  it('同一用户连点报名，只占一个座位', async () => {
    const p = await t.party(org, 1, 5);
    const u = await t.login();
    const res = await Promise.all([1, 2, 3, 4].map(() => t.http.post('/api/orders').set(auth(u.token)).send({ partyId: p.id })));
    expect(res.map((r) => r.status)).toEqual([201, 201, 201, 201]);
    expect(new Set(res.map((r) => r.body.data.orderNo)).size).toBe(1); // 都是同一笔待付订单
    expect((await party(p.id)).joinedCount).toBe(1);
  });

  it('同一笔退款被多个实例同时处理，只退一次', async () => {
    const p = await t.party(org);
    const u = await t.login();
    const no = await t.join(u.token, p.id);
    await t.pay(u.token, no);
    const order = await t.ds.getRepository(Order).findOneByOrFail({ orderNo: no });
    const svc = t.app.get(OrdersService);
    await Promise.all([1, 2, 3].map(() => svc.refundOne(order, '并发', true)));
    await Promise.all([1, 2, 3].map(() => svc.processRefund(order.id)));
    expect(await t.ds.getRepository(Payment).countBy({ orderId: order.id, type: 'refund' as any })).toBe(1);
    expect((await party(p.id)).joinedCount).toBe(0);
  });

  it('时间不受数据库服务器时区影响，按上海日期统计', async () => {
    const u = await t.login();
    // 并发查询，确保用到连接池里的多条连接
    const rows = await Promise.all(Array.from({ length: 8 }, () => t.ds.query('SELECT @@session.time_zone AS tz, SLEEP(0.05)')));
    expect(new Set(rows.map((r) => r[0].tz))).toEqual(new Set(['+08:00']));
    const me = await t.ds.getRepository(User).findOneByOrFail({ id: u.user.id });
    expect(Math.abs(me.createdAt.getTime() - Date.now())).toBeLessThan(60_000);

    await t.ds.getRepository(User).update(u.user.id, { role: 'admin' as any, adminRole: 'super' as any });
    const daily = await t.http.get('/api/admin/stats/daily').set(auth(u.token)).expect(200);
    const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
    expect(daily.body.data.map((d: any) => d.day)).toEqual([today]);
    expect(daily.body.data[0].paidOrders).toBe(5);
  });

  it('昵称支持 emoji', async () => {
    const u = await t.login();
    const res = await t.http.put('/api/users/me').set(auth(u.token)).send({ nickname: '酒友🍻' }).expect(200);
    expect(res.body.data.nickname).toBe('酒友🍻');
  });

  it('Redis 锁：两个实例同时抢，只有一个拿到', async () => {
    const cache = t.app.get(CacheService);
    const got = await Promise.all([1, 2, 3].map(() => cache.tryLock('cron:e2e', 5)));
    expect(got.filter(Boolean)).toHaveLength(1);
  });
});
