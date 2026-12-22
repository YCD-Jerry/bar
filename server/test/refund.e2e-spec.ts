import { auth, boot } from './harness';
import { Order, Party, Payment } from '../src/entities';
import { OrdersService } from '../src/modules/orders/orders.service';
import { PartiesService } from '../src/modules/parties/parties.service';
import { PAY_PROVIDER, PayProvider } from '../src/modules/payments/pay-provider';

describe('退款', () => {
  let t: Awaited<ReturnType<typeof boot>>;
  let provider: PayProvider;
  let orders: OrdersService;
  let org: string;

  beforeAll(async () => {
    t = await boot();
    provider = t.app.get(PAY_PROVIDER);
    orders = t.app.get(OrdersService);
    org = await t.organizer();
  });
  afterEach(() => jest.restoreAllMocks());
  afterAll(() => t?.app.close());

  const row = (orderNo: string) => t.ds.getRepository(Order).findOneByOrFail({ orderNo });
  const refundRecords = async (no: string) => t.ds.getRepository(Payment).countBy({ orderId: (await row(no)).id, type: 'refund' as any });
  const makeDue = (orderNo: string) => t.ds.getRepository(Order).update({ orderNo }, { refundNextAt: new Date(Date.now() - 5000) });
  const paidOrder = async (maxPeople = 5) => {
    const p = await t.party(org, 1, maxPeople);
    const { token } = await t.login();
    const no = await t.join(token, p.id);
    await t.pay(token, no);
    return { p, token, no };
  };
  const earnings = async () => (await t.http.get('/api/organizer/earnings').set(auth(org)).expect(200)).body.data;

  it('渠道报错时显示退款中，到期自动重试，成功后才显示已退款', async () => {
    const { p, token, no } = await paidOrder();
    const before = (await earnings()).pending;
    const refund = jest.spyOn(provider, 'refund').mockRejectedValue(new Error('微信支付请求失败 500'));
    const res = await t.http.post(`/api/orders/${no}/cancel`).set(auth(token)).expect(201);
    expect(res.body.data.status).toBe('refunding');
    expect(JSON.stringify(res.body)).not.toContain('微信支付请求失败');
    expect(await refundRecords(no)).toBe(0);
    expect((await row(no)).refundError).toContain('500');
    // 座位和营销账本立即处理，且只处理一次
    expect((await t.ds.getRepository(Party).findOneByOrFail({ id: p.id })).joinedCount).toBe(0);
    expect((await earnings()).pending).toBe(before - 10000);

    await orders.retryRefunds(); // 没到时间，不重试
    expect(refund).toHaveBeenCalledTimes(1);
    refund.mockRestore();
    await makeDue(no);
    await orders.retryRefunds();
    await orders.retryRefunds();
    expect((await row(no)).status).toBe('refunded');
    expect(await refundRecords(no)).toBe(1);
    expect((await earnings()).pending).toBe(before - 10000);
  });

  it('渠道已受理时只查询结果，不重复发起', async () => {
    const { token, no } = await paidOrder();
    const refund = jest.spyOn(provider, 'refund').mockResolvedValue({ refundId: 'W1', status: 'processing', raw: '{}' });
    const query = jest.spyOn(provider, 'queryRefund').mockResolvedValue({ refundId: 'W1', status: 'success', raw: '{}' });
    await t.http.post(`/api/orders/${no}/cancel`).set(auth(token)).expect(201);
    expect((await row(no)).status).toBe('refunding');
    await makeDue(no);
    await orders.retryRefunds();
    expect(refund).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledTimes(1);
    expect((await row(no)).status).toBe('refunded');
  });

  it('订单关闭后才到账：自动退款；重复通知不会再退', async () => {
    const p = await t.party(org);
    const { token } = await t.login();
    const no = await t.join(token, p.id);
    await t.http.post(`/api/orders/${no}/cancel`).set(auth(token)).expect(201);
    const refund = jest.spyOn(provider, 'refund');
    await orders.markPaid(no, 'T1', '{}');
    await orders.markPaid(no, 'T1', '{}');
    expect((await row(no)).status).toBe('refunded');
    expect(refund).toHaveBeenCalledTimes(1);
  });

  it('活动结束后：重复支付通知不触发退款；售后退款从可提现余额扣回', async () => {
    const { p, no } = await paidOrder();
    const svc = t.app.get(PartiesService);
    await t.ds.getRepository(Party).update(p.id, { status: 'confirmed' as any, startAt: new Date(Date.now() - 13 * 3600_000) });
    await svc.finishPast();
    const before = (await earnings()).available;
    const refund = jest.spyOn(provider, 'refund');
    await orders.markPaid(no, 'T2', '{}');
    expect((await row(no)).status).toBe('completed');
    expect(refund).not.toHaveBeenCalled();

    await orders.refundOne(await row(no), '售后', false);
    expect((await row(no)).status).toBe('refunded');
    expect((await earnings()).available).toBe(before - 10000);
  });

  it('局已取消但有已付款订单漏掉：定时任务补退', async () => {
    const { p, no } = await paidOrder();
    await t.ds.getRepository(Party).update(p.id, { status: 'cancelled' as any });
    await orders.retryRefunds();
    expect((await row(no)).status).toBe('refunded');
  });

  it('C 端接口不泄露卡座成本、营销到手价和平台分成', async () => {
    const { p, token, no } = await paidOrder();
    const bodies = await Promise.all([
      t.http.get('/api/orders').set(auth(token)), t.http.get(`/api/orders/${no}`).set(auth(token)),
      t.http.get(`/api/parties/${p.id}`), t.http.get(`/api/bars/${p.barId}`),
    ]);
    for (const b of bodies) {
      expect(b.status).toBe(200);
      expect(b.text).not.toMatch(/tableCost|organizerPrice|organizerAmount|platformAmount|refundError/);
    }
  });
});
