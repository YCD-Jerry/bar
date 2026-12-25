/** 到店接人：选到店时间 → 付款看联系方式 → 我到了 → 动态码核验（PRD T05、T07、T08、T09） */
import { arrival, auth, boot } from './harness';
import { Order, Party, User } from '../src/entities';
import { PartyStatus, UserRole } from '../src/common/enums';
import { AdminRole } from '../src/common/permissions';
import { OrdersService } from '../src/modules/orders/orders.service';

describe('到店接人', () => {
  let t: Awaited<ReturnType<typeof boot>>;
  let org: string;
  const H = 3600_000;
  beforeAll(async () => {
    t = await boot();
    org = await t.organizer();
  });
  afterEach(() => jest.restoreAllMocks());
  afterAll(() => t?.app.close());

  const post = (url: string, token: string, body: object = {}) => t.http.post(`/api${url}`).set(auth(token)).send(body);
  const get = (url: string, token: string) => t.http.get(`/api${url}`).set(auth(token));
  const create = (body: object) => {
    const startAt = new Date(Date.now() + 5 * H).toISOString();
    return post('/organizer/parties', org, { title: '接人局', minPeople: 1, maxPeople: 5, startAt, ...arrival(startAt), ...body });
  };
  /** 已成局、客人已付款、到店时间就是现在 */
  const ready = async (n = 1) => {
    const p = await t.party(org);
    const guests = [];
    for (let i = 0; i < n; i++) {
      const { token } = await t.login();
      const no = await t.join(token, p.id);
      await t.pay(token, no);
      guests.push({ token, no });
    }
    await t.ds.getRepository(Party).update(p.id, { status: PartyStatus.CONFIRMED });
    await t.ds.getRepository(Order).update({ partyId: p.id }, { arriveAt: new Date() });
    return { p, guests };
  };
  const row = (orderNo: string) => t.ds.getRepository(Order).findOneByOrFail({ orderNo });

  it('发局必须写清到店时间、集合点和联系方式', async () => {
    const now = Date.now();
    for (const bad of [{ slots: [] }, { meetPoint: ' ' }, { contactPhone: '' }, { contactPhone: 'abc' }, { slots: [new Date(now + H)] }, { slots: [new Date(now + 14 * H)] }]) {
      await create(bad).expect(400);
    }
    await create({ contactPhone: '', contactWechat: 'wx_demo' }).expect(201);
  });

  it('只能选给出的时间；没付款再点一次还是同一笔订单', async () => {
    const start = Math.floor(Date.now() / 1000) * 1000 + 5 * H; // MySQL 的 datetime 只存到秒
    const slots = [start + 2 * H, start].map((x) => new Date(x).toISOString());
    const p = (await create({ slots }).expect(201)).body.data;
    expect(p.slots).toEqual([slots[1], slots[0]]);
    const { token } = await t.login();
    const order = (arriveAt?: string) => post('/orders', token, { partyId: p.id, arriveAt });
    expect((await order().expect(400)).body.message).toContain('几点');
    await order(new Date(start + H).toISOString()).expect(400);
    const a = (await order(slots[0]).expect(201)).body.data;
    const b = (await order(slots[1]).expect(201)).body.data;
    expect(b.orderNo).toBe(a.orderNo);
    expect(b.arriveAt).toBe(slots[1]);
    expect((await t.ds.getRepository(Party).findOneByOrFail({ id: p.id })).joinedCount).toBe(1);
  });

  it('联系方式只有付了款的本人能看，退款后收回', async () => {
    const p = await t.party(org);
    const { token } = await t.login();
    const no = await t.join(token, p.id);
    expect((await get(`/orders/${no}`, token).expect(200)).body.data.contact).toBeNull();
    await t.pay(token, no);
    expect((await get(`/orders/${no}`, token).expect(200)).body.data.contact).toEqual({ phone: '13800001111', wechat: '' });
    for (const url of ['/orders', '/parties', `/parties/${p.id}`, `/bars/${p.barId}`]) {
      expect((await get(url, token).expect(200)).text).not.toMatch(/13800001111|contactPhone/);
    }
    await get(`/orders/${no}`, (await t.login()).token).expect(404);
    await post(`/orders/${no}/cancel`, token).expect(201);
    expect((await get(`/orders/${no}`, token).expect(200)).body.data.contact).toBeNull();
  });

  it('「我到了」：成局后、快到时间才能点，重复点只算一次', async () => {
    const { p, guests: [g] } = await ready();
    await get(`/orders/${g.no}/code`, g.token).expect(400);
    await t.ds.getRepository(Order).update({ orderNo: g.no }, { arriveAt: new Date(Date.now() + 3 * H) });
    await post(`/orders/${g.no}/arrive`, g.token).expect(400);
    await t.ds.getRepository(Order).update({ orderNo: g.no }, { arriveAt: new Date() });
    await t.ds.getRepository(Party).update(p.id, { status: PartyStatus.OPEN });
    await post(`/orders/${g.no}/arrive`, g.token).expect(400);
    await t.ds.getRepository(Party).update(p.id, { status: PartyStatus.CONFIRMED });

    const first = (await post(`/orders/${g.no}/arrive`, g.token).expect(201)).body.data;
    const again = (await post(`/orders/${g.no}/arrive`, g.token).expect(201)).body.data;
    expect(first.arrivedAt).toBeTruthy();
    expect(again.arrivedAt).toBe(first.arrivedAt);
    expect(again).toMatchObject({ status: 'paid', verifiedAt: null });
  });

  it('核验：先看是谁再确认；错局、旧码、重复、越权都不改状态', async () => {
    const { p, guests: [a, b] } = await ready(2);
    const other = await t.party(org);
    await post(`/orders/${b.no}/arrive`, b.token).expect(201);
    await post(`/orders/${a.no}/arrive`, a.token).expect(201);
    const { code, refreshIn } = (await get(`/orders/${a.no}/code`, a.token).expect(200)).body.data;
    expect(code).toMatch(/^\d{6}$/);
    expect(refreshIn).toBeGreaterThan(0);
    await get(`/orders/${a.no}/code`, b.token).expect(404);

    const base = `/organizer/parties/${p.id}/pickup`;
    expect((await post(`${base}/lookup`, org, { code }).expect(200)).body.data).toMatchObject({ orderNo: a.no });
    expect((await row(a.no)).verifiedAt).toBeNull();
    await post(`/organizer/parties/${other.id}/pickup/lookup`, org, { code }).expect(400);
    await post(`/organizer/parties/${other.id}/pickup/verify`, org, { code, orderNo: a.no }).expect(404);
    await post(`${base}/verify`, org, { code, orderNo: b.no }).expect(400);
    await post(`${base}/verify`, await t.organizer(), { code, orderNo: a.no }).expect(404);
    await post(`${base}/verify`, a.token, { code, orderNo: a.no }).expect(403);

    const real = Date.now;
    jest.spyOn(Date, 'now').mockImplementation(() => real() + 121_000);
    await post(`${base}/verify`, org, { code, orderNo: a.no }).expect(400);
    jest.restoreAllMocks();
    expect((await row(a.no)).verifiedAt).toBeNull();

    // 两台手机同时确认，只成功一次
    const res = await Promise.all([1, 2].map(() => post(`${base}/verify`, org, { code, orderNo: a.no })));
    expect(res.map((r) => r.status).sort()).toEqual([200, 400]);
    expect((await row(a.no)).verifiedBy).toBeTruthy();
    await post(`${base}/lookup`, org, { code }).expect(400);
    await get(`/orders/${a.no}/code`, a.token).expect(400);

    const members = (await get(`/organizer/parties/${p.id}`, org).expect(200)).body.data.members;
    expect(members.map((m: { orderNo: string }) => m.orderNo)).toEqual([b.no, a.no]); // 等着的在前，接到的在后
    // 接到之后仍可申请售后
    await post('/after-sales', a.token, { orderNo: a.no, category: 'other', content: '现场超员' }).expect(201);
    // 客服打开工单就能看到是谁、哪一局、哪位组局人、几点接到的
    const cs = await t.login();
    await t.ds.getRepository(User).update({ id: cs.user.id }, { role: UserRole.ADMIN, adminRole: AdminRole.SUPPORT });
    const [ticket] = (await get('/admin/after-sales?status=open', cs.token).expect(200)).body.data;
    expect(ticket.order).toMatchObject({ orderNo: a.no, verifiedAt: expect.any(String), user: { phone: expect.any(String) }, party: { id: p.id, bar: { name: expect.any(String) }, organizer: { realName: expect.any(String) } } });
  });

  it('退款中的订单不能再核验', async () => {
    const { p, guests: [g] } = await ready();
    await post(`/orders/${g.no}/arrive`, g.token).expect(201);
    const { code } = (await get(`/orders/${g.no}/code`, g.token).expect(200)).body.data;
    await t.app.get(OrdersService).refundOne(await row(g.no), '售后退款', false);
    await post(`/organizer/parties/${p.id}/pickup/lookup`, org, { code }).expect(400);
    await post(`/organizer/parties/${p.id}/pickup/verify`, org, { code, orderNo: g.no }).expect(400);
    expect((await row(g.no)).verifiedAt).toBeNull();
  });

  it('输错太多次会被拦住', async () => {
    const p = await t.party(org);
    const codes = [];
    for (let i = 0; i < 22; i++) codes.push((await post(`/organizer/parties/${p.id}/pickup/lookup`, org, { code: '000000' })).status);
    expect(codes.slice(0, 20)).toEqual(Array(20).fill(400));
    expect(codes.slice(20)).toEqual([429, 429]);
  });
});
