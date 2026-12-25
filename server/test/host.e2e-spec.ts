/** 组局人改局、记线下占座、看收入明细 */
import { arrival, auth, boot } from './harness';
import { Party } from '../src/entities';
import { PartyStatus } from '../src/common/enums';

describe('组局人工具', () => {
  let t: Awaited<ReturnType<typeof boot>>;
  let org: string;
  beforeAll(async () => {
    t = await boot();
    org = await t.organizer();
  });
  afterAll(() => t?.app.close());

  const put = (url: string, body: object, token = org) => t.http.put(`/api${url}`).set(auth(token)).send(body);
  const get = (url: string, token = org) => t.http.get(`/api${url}`).set(auth(token));
  const guest = async (id: number, pays = true) => {
    const { token } = await t.login();
    const no = await t.join(token, id);
    if (pays) await t.pay(token, no);
    return { token, no };
  };
  /** 发局表单会把整张表再交一次 */
  const form = (p: Party, more: object = {}) => ({
    title: p.title, tableType: p.tableType, minPeople: p.minPeople, maxPeople: p.maxPeople, offlineCount: p.offlineCount, startAt: p.startAt, slots: p.slots, meetPoint: p.meetPoint,
    contactPhone: p.contactPhone, contactWechat: p.contactWechat, tableCost: p.tableCost, quote: p.organizerPrice, description: p.description ?? undefined, ...more,
  });

  it('没人报名时都能改，服务费不变', async () => {
    const p = await t.party(org, 2, 6);
    const startAt = new Date(Math.floor(Date.now() / 1000) * 1000 + 8 * 3600_000).toISOString();
    const q = (await put(`/organizer/parties/${p.id}`, form(p, { title: '改名了', quote: 12000, maxPeople: 8, startAt, ...arrival(startAt) })).expect(200)).body.data;
    expect(q).toMatchObject({ title: '改名了', organizerPrice: 12000, userPrice: 12000 + p.userPrice - p.organizerPrice, maxPeople: 8, startAt });
    expect(new Date(q.deadlineAt).getTime()).toBe(new Date(startAt).getTime() - 2 * 3600_000);
  });

  it('有人占座后，价格时间人数说明锁住，集合点和联系方式还能改', async () => {
    const p = await t.party(org, 2, 6);
    await guest(p.id, false); // 还没付款也算
    const later = new Date(new Date(p.startAt).getTime() + 3600_000).toISOString();
    for (const bad of [{ title: '换个名' }, { quote: 9000 }, { minPeople: 3 }, { maxPeople: 7 }, { description: '酒没了' }, { tableType: '散台' }, { startAt: later, slots: [later] }, { slots: [later] }]) {
      expect((await put(`/organizer/parties/${p.id}`, form(p, bad)).expect(400)).body.message).toContain('有人报名');
    }
    const q = (await put(`/organizer/parties/${p.id}`, form(p, { meetPoint: '二楼吧台', contactWechat: 'wx_new', maxPeople: 5, slots: [...p.slots!, later] })).expect(200)).body.data;
    expect(q).toMatchObject({ meetPoint: '二楼吧台', contactWechat: 'wx_new', maxPeople: 5, joinedCount: 1 });
    expect(q.slots).toHaveLength(2);
  });

  it('别人的局、取消的局不能改', async () => {
    const p = await t.party(org);
    const other = await t.organizer();
    await put(`/organizer/parties/${p.id}`, form(p), other).expect(404);
    await put(`/organizer/parties/${p.id}/offline`, { count: 1 }, other).expect(404);
    await t.ds.getRepository(Party).update(p.id, { status: PartyStatus.CANCELLED });
    await put(`/organizer/parties/${p.id}`, form(p)).expect(400);
    await put(`/organizer/parties/${p.id}/offline`, { count: 1 }).expect(400);
  });

  it('线下的人占座：座位跟着减，满了不能再报，不算进成局人数', async () => {
    const p = await t.party(org, 2, 4);
    await put(`/organizer/parties/${p.id}/offline`, { count: 3 }).expect(400); // 剩 1 座，永远凑不够 2 人
    await put(`/organizer/parties/${p.id}/offline`, { count: 2 }).expect(200);
    expect((await get(`/parties/${p.id}`)).body.data).toMatchObject({ seatsLeft: 2, offlineCount: 2, status: 'open' });
    await guest(p.id);
    await t.http.post(`/api/organizer/parties/${p.id}/confirm`).set(auth(org)).expect(400);
    const b = await guest(p.id);
    expect((await get(`/parties/${p.id}`)).body.data).toMatchObject({ seatsLeft: 0, status: 'full' });
    await t.http.post('/api/orders').set(auth((await t.login()).token)).send({ partyId: p.id }).expect(400);

    // 线下少来一位，重新开放；线上退一位也一样
    const less = (await put(`/organizer/parties/${p.id}/offline`, { count: 1 }).expect(200)).body.data;
    expect(less).toMatchObject({ status: 'open', offlineCount: 1 });
    await put(`/organizer/parties/${p.id}/offline`, { count: 2 }).expect(200);
    await t.http.post(`/api/orders/${b.no}/cancel`).set(auth(b.token)).expect(201);
    expect((await get(`/parties/${p.id}`)).body.data).toMatchObject({ seatsLeft: 1, status: 'open' });
  });

  it('一边报名一边加线下的人，不会超过上限', async () => {
    const p = await t.party(org, 1, 4);
    const people = await Promise.all([1, 2, 3, 4].map(() => t.login()));
    await Promise.all([
      put(`/organizer/parties/${p.id}/offline`, { count: 2 }).then(),
      ...people.map(({ token }) => t.http.post('/api/orders').set(auth(token)).send({ partyId: p.id }).then()),
    ]);
    const now = await t.ds.getRepository(Party).findOneByOrFail({ id: p.id });
    expect(now.joinedCount + now.offlineCount).toBeLessThanOrEqual(4);
  });

  it('收入明细按局合计，退掉的单独列', async () => {
    const mine = await t.organizer();
    const p = await t.party(mine);
    await guest(p.id);
    const b = await guest(p.id);
    await t.http.post(`/api/orders/${b.no}/cancel`).set(auth(b.token)).expect(201);
    const e = (await get('/organizer/earnings', mine).expect(200)).body.data;
    expect(e.pending).toBe(p.organizerPrice);
    expect(e.parties).toEqual([expect.objectContaining({ partyId: p.id, income: 2 * p.organizerPrice, refunded: p.organizerPrice, net: p.organizerPrice })]);
  });
});
