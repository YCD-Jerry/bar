/**
 * 端到端：组局人发局 → 用户报名 → 模拟支付 → 满员/防超卖 → 退款 → 截止成局 → 结算。
 * 默认用内存 SQLite；npm run test:e2e:mysql 会改用真实 MySQL + Redis（见 test/env.ts）。
 */
import './env';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/bootstrap';
import { arrival } from './harness';
import { resetStores } from './env';
import { Bar, Order, Party } from '../src/entities';
import { PartiesService } from '../src/modules/parties/parties.service';

describe('组局主流程', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let n = 0;

  const login = async () => {
    const phone = `1370000${String(1000 + n++).padStart(4, '0')}`;
    const sent = await http.post('/api/auth/sms/send').send({ phone }).expect(201);
    const res = await http.post('/api/auth/sms/login').send({ phone, code: sent.body.data.devCode }).expect(201);
    return res.body.data.token as string;
  };
  const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = setupApp(mod.createNestApplication());
    await app.init();
    await resetStores(app);
    http = request(app.getHttpServer());
  });
  afterAll(() => app.close());

  it('完整流程', async () => {
    const bar = await app.get(DataSource).getRepository(Bar).save({ name: '测试酒吧', district: '静安', lat: 31.22, lng: 121.45, partnered: true });

    // 组局人申请（Demo 自动通过）并刷新 token
    let org = await login();
    await http.post('/api/organizer/apply').set(auth(org)).send({ barId: bar.id, realName: '张三' }).expect(201);
    org = (await http.post('/api/auth/refresh').set(auth(org)).expect(201)).body.data.token;

    const startAt = new Date(Date.now() + 5 * 3600_000).toISOString();
    const created = await http.post('/api/organizer/parties').set(auth(org))
      .send({ title: '测试局', minPeople: 2, maxPeople: 3, tableCost: 30000, startAt, ...arrival(startAt) }).expect(201);
    const partyId = created.body.data.id;
    expect(created.body.data.userPrice).toBe(13800); // 没填报价：默认 100 + 38

    // 组局人自己报价，平台加服务费；乱填的拒绝，也不能直接改总价
    const post = (body: object) => http.post('/api/organizer/parties').set(auth(org)).send({ title: '自己定价', minPeople: 1, maxPeople: 2, startAt, ...arrival(startAt), ...body });
    expect((await http.get('/api/organizer/pricing').set(auth(org)).expect(200)).body.data).toEqual({ quote: 10000, quoteMax: 200000, serviceFee: 3800 });
    for (const quote of [0, -100, 12345, 200100]) await post({ quote }).expect(400);
    const ownId = (await post({ quote: 16800, userPrice: 1 }).expect(201)).body.data.id; // 总价由服务器算，传了也不认
    const shown = (await http.get(`/api/parties/${ownId}`).expect(200)).body.data;
    expect(shown).toMatchObject({ userPrice: 20600, quote: 16800, serviceFee: 3800 });
    const buyer = await login();
    const bought = (await http.post('/api/orders').set(auth(buyer)).send({ partyId: ownId }).expect(201)).body.data;
    expect(bought.amount).toBe(20600);
    expect(await app.get(DataSource).getRepository(Order).findOneByOrFail({ orderNo: bought.orderNo })).toMatchObject({ organizerAmount: 16800, platformAmount: 3800 });
    await http.post(`/api/organizer/parties/${ownId}/cancel`).set(auth(org)).expect(201);

    // C 端列表看不到成本价
    const list = await http.get('/api/parties').expect(200);
    expect(list.body.data[0].tableCost).toBeUndefined();
    expect(list.body.data[0].organizerPrice).toBeUndefined();

    // 3 个用户报名并支付
    const users = [await login(), await login(), await login()];
    const orderNos: string[] = [];
    for (const u of users) {
      const o = await http.post('/api/orders').set(auth(u)).send({ partyId }).expect(201);
      orderNos.push(o.body.data.orderNo);
      const pay = await http.post(`/api/orders/${o.body.data.orderNo}/pay`).set(auth(u)).send({ channel: 'jsapi' }).expect(201);
      expect(pay.body.data.params.mock).toBe(true);
      await http.post(`/api/payments/mock/confirm/${o.body.data.orderNo}`).set(auth(u)).expect(201);
    }
    // 重复回调幂等
    await http.post(`/api/payments/mock/confirm/${orderNos[0]}`).set(auth(users[0])).expect(201);

    // 满员后第 4 人报名失败
    const late = await login();
    const full = await http.post('/api/orders').set(auth(late)).send({ partyId }).expect(400);
    expect(full.body.code).toBe(40001);

    // 一人截止前退款 → 座位释放，局回到 open
    await http.post(`/api/orders/${orderNos[2]}/cancel`).set(auth(users[2])).expect(201);
    let detail = await http.get(`/api/organizer/parties/${partyId}`).set(auth(org)).expect(200);
    expect(detail.body.data.status).toBe('open');
    expect(detail.body.data.paidCount).toBe(2);
    expect(detail.body.data.earned).toBe(20000);

    // 第 4 人可以补位（只占座不付款）
    await http.post('/api/orders').set(auth(late)).send({ partyId }).expect(201);

    // 模拟截止 → 成局
    const repo = app.get(DataSource).getRepository(Party);
    await repo.update(partyId, { deadlineAt: new Date(Date.now() - 1000) });
    const svc = app.get(PartiesService);
    await svc.settleDeadlines();
    detail = await http.get(`/api/organizer/parties/${partyId}`).set(auth(org)).expect(200);
    expect(detail.body.data.status).toBe('confirmed');

    // 成局后不能自助退款
    const noRefund = await http.post(`/api/orders/${orderNos[0]}/cancel`).set(auth(users[0])).expect(400);
    expect(noRefund.body.message).toContain('售后');

    // 活动结束 → 收入解冻
    await repo.update(partyId, { startAt: new Date(Date.now() - 13 * 3600_000) });
    await svc.finishPast();
    const earn = await http.get('/api/organizer/earnings').set(auth(org)).expect(200);
    expect(earn.body.data.available).toBe(20000);
    expect(earn.body.data.pending).toBe(0);

    // 酒鬼地图
    const map = await http.get('/api/bars/map?minLat=31&maxLat=32&minLng=121&maxLng=122').expect(200);
    expect(map.body.data.length).toBe(1);
  });

  it('人数不足自动取消并退款', async () => {
    const bar = await app.get(DataSource).getRepository(Bar).save({ name: '测试酒吧2', lat: 31.2, lng: 121.4, partnered: true });
    let org = await login();
    await http.post('/api/organizer/apply').set(auth(org)).send({ barId: bar.id, realName: '李四' });
    org = (await http.post('/api/auth/refresh').set(auth(org))).body.data.token;
    const startAt = new Date(Date.now() + 5 * 3600_000).toISOString();
    const p = await http.post('/api/organizer/parties').set(auth(org))
      .send({ title: '冷门局', minPeople: 5, maxPeople: 8, startAt, ...arrival(startAt) }).expect(201);
    const u = await login();
    const o = await http.post('/api/orders').set(auth(u)).send({ partyId: p.body.data.id }).expect(201);
    await http.post(`/api/payments/mock/confirm/${o.body.data.orderNo}`).set(auth(u)).expect(201);

    await app.get(DataSource).getRepository(Party).update(p.body.data.id, { deadlineAt: new Date(Date.now() - 1000) });
    await app.get(PartiesService).settleDeadlines();
    const mine = await http.get(`/api/orders/${o.body.data.orderNo}`).set(auth(u)).expect(200);
    expect(mine.body.data.status).toBe('refunded');
    const earn = await http.get('/api/organizer/earnings').set(auth(org)).expect(200);
    expect(earn.body.data.pending).toBe(0);
  });
});

describe('管理后台：埋点、统计、权限', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  let ds: DataSource;
  const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

  const login = async (phone: string) => {
    const sent = await http.post('/api/auth/sms/send').send({ phone }).expect(201);
    return (await http.post('/api/auth/sms/login').send({ phone, code: sent.body.data.devCode }).expect(201)).body.data;
  };

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = setupApp(mod.createNestApplication());
    await app.init();
    await resetStores(app);
    http = request(app.getHttpServer());
    ds = app.get(DataSource);
  });
  afterAll(() => app.close());

  it('埋点上报 + 统计 + 角色权限 + 操作日志 + 封禁', async () => {
    const { User } = await import('../src/entities');
    // 超级管理员
    const sup = await login('13811110000');
    await ds.getRepository(User).update(sup.user.id, { role: 'admin' as any, adminRole: 'super' as any });
    // 普通用户上报埋点
    const u = await login('13811110001');
    await http.post('/api/track').set(auth(u.token)).send({
      deviceId: 'device-abc-123', platform: 'mp-weixin',
      events: [{ event: 'app_launch' }, { event: 'page_view', page: 'pages/index/index' }, { event: 'page_view', page: 'pages/party/detail' }, { event: 'game_play', props: { score: 12 } }],
    }).expect(200);
    // 匿名设备
    await http.post('/api/track').send({ deviceId: 'device-anon-999', platform: 'h5', events: [{ event: 'page_view', page: 'pages/map/map' }] }).expect(200);

    // 普通用户不能看后台
    await http.get('/api/admin/stats/overview').set(auth(u.token)).expect(403);

    const me = await http.get('/api/admin/me').set(auth(sup.token)).expect(200);
    expect(me.body.data.perms).toContain('admins:manage');

    const ov = await http.get('/api/admin/stats/overview').set(auth(sup.token)).expect(200);
    expect(ov.body.data.activeDevices).toBe(2);
    expect(ov.body.data.pageViews).toBe(3);
    expect(ov.body.data.launches).toBe(1);
    const daily = await http.get('/api/admin/stats/daily').set(auth(sup.token)).expect(200);
    expect(daily.body.data.length).toBeGreaterThan(0);
    const funnel = await http.get('/api/admin/stats/funnel').set(auth(sup.token)).expect(200);
    expect(funnel.body.data[1].value).toBe(1);
    const pages = await http.get('/api/admin/stats/pages').set(auth(sup.token)).expect(200);
    expect(pages.body.data.length).toBe(3);
    const detail = await http.get(`/api/admin/users/${u.user.id}`).set(auth(sup.token)).expect(200);
    expect(detail.body.data.usageCount).toBe(4);

    // 任命客服：客服能查用户，不能看数据看板，不能管理管理员
    const cs = await login('13811110002');
    await http.put(`/api/admin/admins/${cs.user.id}`).set(auth(sup.token)).send({ adminRole: 'support' }).expect(200);
    await http.get('/api/admin/users').set(auth(cs.token)).expect(200);
    await http.get('/api/admin/stats/overview').set(auth(cs.token)).expect(403);
    await http.put(`/api/admin/admins/${u.user.id}`).set(auth(cs.token)).send({ adminRole: 'super' }).expect(403);

    // 撤销后立即失效（无需重新登录）
    await http.put(`/api/admin/admins/${cs.user.id}`).set(auth(sup.token)).send({ adminRole: null }).expect(200);
    await http.get('/api/admin/users').set(auth(cs.token)).expect(403);

    // 封禁用户：不能再换取登录凭证、不能下单
    await http.put(`/api/admin/users/${u.user.id}/ban`).set(auth(sup.token)).send({ banned: true }).expect(200);
    await http.post('/api/auth/refresh').set(auth(u.token)).expect(403);
    await http.post('/api/orders').set(auth(u.token)).send({ partyId: 1 }).expect(403);

    // 操作日志
    await new Promise((r) => setTimeout(r, 50));
    const logs = await http.get('/api/admin/audit-logs').set(auth(sup.token)).expect(200);
    expect(logs.body.data.total).toBe(3); // 任命、撤销、封禁；被拒绝的操作不记录
    expect(logs.body.data.list[0].action).toContain('/ban');
  });
});
