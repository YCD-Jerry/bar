import { createHmac } from 'crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Order, Party } from '../../entities';
import { OrderStatus, PartyStatus } from '../../common/enums';
import { BizException, ErrorCode } from '../../common/biz.exception';
import { CacheService } from '../../common/cache.service';
import { OrdersService } from './orders.service';

/**
 * 到店接人：客人点「我到了」→ 出示动态码 → 组局人扫码或手输 → 核对订单 → 确认接到。
 *  - 动态码由订单号和时间算出，不落库、不写日志；上一个周期的码还能用，免得刚念完就过期。
 *  - 核验只记录接人交接，不影响退款和售后；退款中的订单不能核验。
 *  - 时效、提前量等都在 .env 的 ARRIVAL_* 里，规则待定。
 */
@Injectable()
export class PickupService {
  constructor(
    @InjectDataSource() private readonly ds: DataSource,
    @InjectRepository(Order) private readonly repo: Repository<Order>,
    private readonly orders: OrdersService,
    private readonly cache: CacheService,
    private readonly config: ConfigService,
  ) {}

  private cfg(key: 'codeTtlSec' | 'earlyMin' | 'waitHintMin' | 'maxFails') {
    return this.config.get<number>(`arrival.${key}`)!;
  }

  /** 客人最早什么时候能点「我到了」 */
  opensAt(order: Order) {
    const at = order.arriveAt ?? order.party!.startAt;
    return new Date(at.getTime() - this.cfg('earlyMin') * 60_000);
  }

  /** 客人点「我到了」。重复点不会改到店时间，也不会多出一个待接的人 */
  async arrive(userId: number, orderNo: string) {
    const order = await this.orders.detail(userId, orderNo);
    if (order.arrivedAt) return order;
    this.assertOngoing(order);
    if (this.opensAt(order).getTime() > Date.now()) throw new BizException(ErrorCode.ORDER_STATE, '还没到时候，快到店了再点');
    await this.ds.transaction(async (em) => {
      await this.orders.lockParty(em, order.partyId);
      const res = await em.update(Order, { id: order.id, status: OrderStatus.PAID, arrivedAt: IsNull() }, { arrivedAt: new Date() });
      if (!res.affected && !(await em.existsBy(Order, { id: order.id, arrivedAt: Not(IsNull()) }))) throw new BizException(ErrorCode.ORDER_STATE, '订单状态变了，刷新看看');
    });
    return this.orders.detail(userId, orderNo);
  }

  /** 客人的动态码。只有点过「我到了」且还没被接到才给 */
  async code(userId: number, orderNo: string) {
    const order = await this.orders.detail(userId, orderNo);
    this.assertOngoing(order);
    if (!order.arrivedAt || order.verifiedAt) throw new BizException(ErrorCode.ORDER_STATE, '订单状态变了，刷新看看');
    const ttl = this.cfg('codeTtlSec') * 1000;
    const step = Math.floor(Date.now() / ttl);
    // 返回剩余秒数而不是时刻，手机时间不准也能按时刷新
    return { code: this.codeAt(order.id, step), partyId: order.partyId, refreshIn: Math.max(1, Math.ceil(((step + 1) * ttl - Date.now()) / 1000)), waitHintMin: this.cfg('waitHintMin') };
  }

  /** 组局人扫码或输码：只返回订单摘要，不改状态，看清是谁再确认 */
  async lookup(party: Party, code: string) {
    return this.limited(party.id, async () => {
      const waiting = await this.repo.find({ where: { partyId: party.id, status: OrderStatus.PAID, arrivedAt: Not(IsNull()), verifiedAt: IsNull() }, relations: { user: true } });
      const hit = waiting.filter((o) => this.matches(o.id, code));
      if (hit.length !== 1) throw new BizException(ErrorCode.PICKUP_CODE_INVALID, '码不对或者过期了，让客人刷新一下');
      return { orderNo: hit[0].orderNo, nickname: hit[0].user?.nickname, arriveAt: hit[0].arriveAt, arrivedAt: hit[0].arrivedAt };
    });
  }

  /** 组局人确认接到。要求再带一次码，避免只凭订单号就能标记 */
  async verify(party: Party, orderNo: string, code: string, operatorId: number) {
    return this.limited(party.id, async () => {
      const order = await this.repo.findOneBy({ orderNo, partyId: party.id });
      if (!order) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '这位不是这一局的', 404);
      if (order.verifiedAt) throw new BizException(ErrorCode.ORDER_STATE, '这位已经接到了');
      if (!order.arrivedAt || !this.matches(order.id, code)) throw new BizException(ErrorCode.PICKUP_CODE_INVALID, '码不对或者过期了，让客人刷新一下');
      const verifiedAt = new Date();
      await this.ds.transaction(async (em) => {
        await this.orders.lockParty(em, party.id);
        const res = await em.update(Order, { id: order.id, status: OrderStatus.PAID, verifiedAt: IsNull() }, { verifiedAt, verifiedBy: operatorId });
        if (!res.affected) throw new BizException(ErrorCode.ORDER_STATE, '订单状态变了，刷新看看');
      });
      return { orderNo, verifiedAt };
    });
  }

  private assertOngoing(order: Order) {
    if (order.status !== OrderStatus.PAID) throw new BizException(ErrorCode.ORDER_STATE, '订单状态变了，刷新看看');
    if (order.party!.status !== PartyStatus.CONFIRMED) throw new BizException(ErrorCode.ORDER_STATE, '还没成局，成局后再点');
  }

  private codeAt(orderId: number, step: number) {
    const mac = createHmac('sha256', this.config.get<string>('jwt.secret')!).update(`arrival:${orderId}:${step}`).digest();
    return String(mac.readUInt32BE(0) % 1_000_000).padStart(6, '0');
  }

  private matches(orderId: number, code: string) {
    const step = Math.floor(Date.now() / (this.cfg('codeTtlSec') * 1000));
    return [step, step - 1].some((s) => this.codeAt(orderId, s) === code);
  }

  /** 防猜码：先计数再验，猜对了退回这一次 */
  private async limited<T>(partyId: number, run: () => Promise<T>): Promise<T> {
    const key = `pickup:fail:${partyId}`;
    if ((await this.cache.incr(key, 1, 600)) > this.cfg('maxFails')) throw new BizException(ErrorCode.PICKUP_CODE_INVALID, '试错太多次了，过 10 分钟再来', HttpStatus.TOO_MANY_REQUESTS);
    const result = await run();
    await this.cache.incr(key, -1, 600);
    return result;
  }
}
