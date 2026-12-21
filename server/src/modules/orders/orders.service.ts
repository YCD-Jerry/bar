import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, LessThan, Repository } from 'typeorm';
import { Order, Party, User } from '../../entities';
import { OrderStatus, PartyStatus } from '../../common/enums';
import { BizException, ErrorCode } from '../../common/biz.exception';
import { genOrderNo } from '../../common/util';
import { PaymentsService } from '../payments/payments.service';
import { LedgerService } from '../settlements/ledger.service';

const JOINABLE = [PartyStatus.OPEN];
const ACTIVE_ORDER = [OrderStatus.PENDING, OrderStatus.PAID];

/**
 * 订单 = 用户在某个局里占一个座位。
 * 关键点：
 *  1. 防超卖：用条件 UPDATE（joinedCount < maxPeople）原子占座，不依赖先查后改。
 *  2. 待支付订单 N 分钟内不付款自动释放座位（见 tasks 模块）。
 *  3. 支付回调幂等：只有 pending → paid 才会入账。
 */
@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectDataSource() private readonly ds: DataSource,
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    private readonly payments: PaymentsService,
    private readonly ledger: LedgerService,
    private readonly config: ConfigService,
  ) {}

  /** 报名：占座 + 创建待支付订单 */
  async create(userId: number, partyId: number) {
    return this.ds.transaction(async (em) => {
      const me = await em.findOneBy(User, { id: userId });
      if (!me || me.banned) throw new BizException(ErrorCode.FORBIDDEN, '账号不可用，请联系客服', 403);
      const party = await em.findOneBy(Party, { id: partyId });
      if (!party) throw new BizException(ErrorCode.PARTY_NOT_FOUND, '局不存在', 404);
      if (!JOINABLE.includes(party.status) || party.deadlineAt.getTime() < Date.now()) {
        throw new BizException(ErrorCode.PARTY_NOT_JOINABLE, party.status === PartyStatus.FULL ? '已满员' : '该局已停止报名');
      }
      const exist = await em.findOne(Order, { where: { userId, partyId, status: In(ACTIVE_ORDER) } });
      if (exist) throw new BizException(ErrorCode.ALREADY_JOINED, '你已报名该局');

      const res = await em
        .createQueryBuilder()
        .update(Party)
        .set({ joinedCount: () => 'joinedCount + 1' })
        .where('id = :id AND status = :st AND joinedCount < maxPeople', { id: partyId, st: PartyStatus.OPEN })
        .execute();
      if (!res.affected) throw new BizException(ErrorCode.PARTY_FULL, '手慢了，座位已满');
      await em
        .createQueryBuilder()
        .update(Party)
        .set({ status: PartyStatus.FULL })
        .where('id = :id AND status = :st AND joinedCount >= maxPeople', { id: partyId, st: PartyStatus.OPEN })
        .execute();

      const fee = this.config.get<number>('pricing.organizerFeePerHead') ?? 0;
      const organizerAmount = Math.max(party.organizerPrice - fee, 0);
      const timeoutMin = this.config.get<number>('pricing.payTimeoutMin') ?? 15;
      return em.save(Order, {
        orderNo: genOrderNo(),
        userId,
        partyId,
        amount: party.userPrice,
        organizerAmount,
        platformAmount: party.userPrice - organizerAmount,
        status: OrderStatus.PENDING,
        payExpireAt: new Date(Date.now() + timeoutMin * 60_000),
        paidAt: null,
        refundReason: null,
      });
    });
  }

  /** 获取调起支付的参数 */
  async prepay(userId: number, orderNo: string, channel: 'jsapi' | 'app' | 'h5') {
    const order = await this.orders.findOne({ where: { orderNo, userId }, relations: { party: true, user: true } });
    if (!order) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '订单不存在', 404);
    if (order.status !== OrderStatus.PENDING || order.payExpireAt.getTime() < Date.now()) {
      throw new BizException(ErrorCode.ORDER_STATE, '订单已失效，请重新报名');
    }
    const params = await this.payments.prepay({
      orderNo, amount: order.amount, description: `组局-${order.party!.title}`, openid: order.user!.openid, channel,
    });
    return { provider: this.payments.providerName, params };
  }

  /** 支付成功回调（幂等） */
  async markPaid(orderNo: string, tradeNo: string, raw: string) {
    return this.ds.transaction(async (em) => {
      const order = await em.findOneBy(Order, { orderNo });
      if (!order) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '订单不存在', 404);
      const upd = await em.update(Order, { id: order.id, status: OrderStatus.PENDING }, { status: OrderStatus.PAID, paidAt: new Date() });
      if (!upd.affected) {
        if (order.status === OrderStatus.PAID) return order; // 重复回调
        // 已超时取消但用户其实付了钱：直接原路退款，避免吞钱
        this.logger.warn(`订单 ${orderNo} 状态 ${order.status} 收到支付成功，自动退款`);
        await this.payments.recordPay(em, order, tradeNo, raw);
        await this.payments.refund(order, '订单已超时关闭，自动退款');
        await em.update(Order, order.id, { status: OrderStatus.REFUNDED, refundReason: '支付超时自动退款' });
        return order;
      }
      await em.increment(Party, { id: order.partyId }, 'paidCount', 1);
      const party = await em.findOneByOrFail(Party, { id: order.partyId });
      await this.payments.recordPay(em, order, tradeNo, raw);
      await this.ledger.income(em, order, party);
      return em.findOneByOrFail(Order, { id: order.id });
    });
  }

  /** 用户取消：待支付直接取消；已支付在截止前可全额退款 */
  async cancelByUser(userId: number, orderNo: string) {
    const order = await this.orders.findOne({ where: { orderNo, userId }, relations: { party: true } });
    if (!order) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '订单不存在', 404);
    const party = order.party!;
    if (order.status === OrderStatus.PENDING) return this.releaseSeat(order, OrderStatus.CANCELLED, '用户取消');
    if (order.status === OrderStatus.PAID) {
      if (party.status === PartyStatus.CONFIRMED || party.deadlineAt.getTime() < Date.now()) {
        throw new BizException(ErrorCode.ORDER_STATE, '已成局，不能自助退款，如有问题请发起售后');
      }
      return this.refundOne(order, '用户截止前取消', true);
    }
    throw new BizException(ErrorCode.ORDER_STATE, '当前订单状态不可取消');
  }

  /** 释放座位（待支付取消/超时） */
  async releaseSeat(order: Order, status: OrderStatus, reason: string) {
    return this.ds.transaction(async (em) => {
      const upd = await em.update(Order, { id: order.id, status: OrderStatus.PENDING }, { status, refundReason: reason });
      if (!upd.affected) return null;
      await this.decrementSeat(em, order.partyId, false);
      return em.findOneByOrFail(Order, { id: order.id });
    });
  }

  /** 已支付订单退款（用户取消 / 局取消 / 售后） */
  async refundOne(order: Order, reason: string, freeSeat: boolean) {
    const claimed = await this.ds.transaction(async (em) => {
      const upd = await em.update(Order, { id: order.id, status: In([OrderStatus.PAID, OrderStatus.COMPLETED]) }, { status: OrderStatus.REFUNDED, refundReason: reason });
      if (!upd.affected) return false;
      const party = await em.findOneByOrFail(Party, { id: order.partyId });
      await this.ledger.reversal(em, order, party);
      if (freeSeat) await this.decrementSeat(em, order.partyId, true);
      return true;
    });
    if (!claimed) return null;
    // 调第三方放在事务外；失败需告警人工处理（TODO：退款重试队列）
    try {
      await this.payments.refund(order, reason);
    } catch (e) {
      this.logger.error(`退款失败 ${order.orderNo}: ${(e as Error).message}`);
    }
    return this.orders.findOneByOrFail({ id: order.id });
  }

  private async decrementSeat(em: EntityManager, partyId: number, paid: boolean) {
    await em.decrement(Party, { id: partyId }, 'joinedCount', 1);
    if (paid) await em.decrement(Party, { id: partyId }, 'paidCount', 1);
    await em
      .createQueryBuilder()
      .update(Party)
      .set({ status: PartyStatus.OPEN })
      .where('id = :id AND status = :st AND joinedCount < maxPeople', { id: partyId, st: PartyStatus.FULL })
      .execute();
  }

  /** 定时任务：超时未支付 → 释放座位 */
  async expirePending() {
    const list = await this.orders.find({ where: { status: OrderStatus.PENDING, payExpireAt: LessThan(new Date()) }, take: 200 });
    for (const o of list) await this.releaseSeat(o, OrderStatus.CANCELLED, '支付超时');
    return list.length;
  }

  mine(userId: number) {
    return this.orders.find({ where: { userId }, relations: { party: { bar: true } }, order: { id: 'DESC' }, take: 100 });
  }

  async detail(userId: number, orderNo: string) {
    const o = await this.orders.findOne({ where: { orderNo, userId }, relations: { party: { bar: true } } });
    if (!o) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '订单不存在', 404);
    return o;
  }

  /** 某局的有效订单（给组局人看名单 / 批量退款） */
  byParty(partyId: number, statuses = ACTIVE_ORDER) {
    return this.orders.find({ where: { partyId, status: In(statuses) }, relations: { user: true }, order: { id: 'ASC' } });
  }

  async completeParty(partyId: number) {
    await this.orders.update({ partyId, status: OrderStatus.PAID }, { status: OrderStatus.COMPLETED });
  }

  findByNo(orderNo: string) {
    return this.orders.findOneBy({ orderNo });
  }
}
