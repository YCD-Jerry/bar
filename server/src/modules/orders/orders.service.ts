import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, LessThan, LessThanOrEqual, Repository } from 'typeorm';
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
 *  1. 防超卖：用条件 UPDATE（joinedCount + offlineCount < maxPeople）原子占座，不依赖先查后改。
 *  2. 待支付订单 N 分钟内不付款自动释放座位（见 tasks 模块）。
 *  3. 支付回调幂等：只有 pending → paid 才会入账。
 *  4. 加锁顺序固定为 局 → 用户 → 订单（见 lockParty），否则 MySQL 会死锁。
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
  async create(userId: number, partyId: number, slot?: Date) {
    return this.ds.transaction(async (em) => {
      await this.lockParty(em, partyId);
      // 再锁住用户这一行，让同一用户的并发报名（连点按钮）排队，否则会重复占座
      await em.update(User, { id: userId }, { lastActiveAt: new Date() });
      const me = await em.findOneBy(User, { id: userId });
      if (!me || me.banned) throw new BizException(ErrorCode.FORBIDDEN, '账号不可用，请联系客服', 403);
      const party = await em.findOneBy(Party, { id: partyId });
      if (!party) throw new BizException(ErrorCode.PARTY_NOT_FOUND, '局不存在', 404);
      const exist = await em.findOne(Order, { where: { userId, partyId, status: In(ACTIVE_ORDER) } });
      if (exist?.status === OrderStatus.PAID) throw new BizException(ErrorCode.ALREADY_JOINED, '你已报名该局');
      if (exist && exist.payExpireAt.getTime() > Date.now()) {
        // 还没付款又点了一次报名：接着付同一笔，只更新到店时间
        const arriveAt = this.pickSlot(party, slot);
        await em.update(Order, { id: exist.id, status: OrderStatus.PENDING }, { arriveAt });
        return em.findOneByOrFail(Order, { id: exist.id });
      }
      if (!JOINABLE.includes(party.status) || party.deadlineAt.getTime() < Date.now()) {
        throw new BizException(ErrorCode.PARTY_NOT_JOINABLE, party.status === PartyStatus.FULL ? '已满员' : '该局已停止报名');
      }
      // 上一笔刚过付款时间，定时任务还没来得及释放
      if (exist) throw new BizException(ErrorCode.ALREADY_JOINED, '上一笔订单正在关闭，过一分钟再报名');
      const arriveAt = this.pickSlot(party, slot);

      const res = await em
        .createQueryBuilder()
        .update(Party)
        .set({ joinedCount: () => 'joinedCount + 1' })
        .where('id = :id AND status = :st AND joinedCount + offlineCount < maxPeople', { id: partyId, st: PartyStatus.OPEN })
        .execute();
      if (!res.affected) throw new BizException(ErrorCode.PARTY_FULL, '手慢了，座位已满');
      await em
        .createQueryBuilder()
        .update(Party)
        .set({ status: PartyStatus.FULL })
        .where('id = :id AND status = :st AND joinedCount + offlineCount >= maxPeople', { id: partyId, st: PartyStatus.OPEN })
        .execute();

      const fee = this.config.get<number>('pricing.organizerFeePerHead') ?? 0;
      const organizerAmount = Math.max(party.organizerPrice - fee, 0);
      const timeoutMin = this.config.get<number>('pricing.payTimeoutMin') ?? 15;
      return em.save(Order, {
        orderNo: genOrderNo(),
        userId,
        partyId,
        arriveAt,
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

  /** 到店时间必须是组局人给的其中一个；只有一个时可以不选 */
  private pickSlot(party: Party, slot?: Date) {
    const slots = party.slots?.length ? party.slots.map((s) => new Date(s)) : [party.startAt];
    const hit = slot ? slots.find((s) => s.getTime() === slot.getTime()) : slots.length === 1 ? slots[0] : undefined;
    if (!hit) throw new BizException(ErrorCode.PARTY_NOT_JOINABLE, slot ? '这个到店时间不能选了，换一个' : '先选几点到店');
    return hit;
  }

  /** 获取调起支付的参数 */
  async prepay(userId: number, orderNo: string, channel: 'jsapi' | 'app' | 'h5') {
    const order = await this.orders.findOne({ where: { orderNo, userId }, relations: { party: true, user: true } });
    if (!order) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '订单不存在', 404);
    if (order.status !== OrderStatus.PENDING || order.payExpireAt.getTime() < Date.now()) {
      throw new BizException(ErrorCode.ORDER_STATE, '订单已失效，请重新报名');
    }
    const params = await this.payments.prepay({
      orderNo, amount: order.amount, description: `局序-${order.party!.title}`, openid: order.user!.openid, channel,
    });
    return { provider: this.payments.providerName, params };
  }

  /** 支付成功回调（幂等：重复通知不会重复入账，也不会误触发退款） */
  async markPaid(orderNo: string, tradeNo: string, raw: string) {
    const { id, late } = await this.ds.transaction(async (em) => {
      const order = await em.findOneBy(Order, { orderNo });
      if (!order) throw new BizException(ErrorCode.ORDER_NOT_FOUND, '订单不存在', 404);
      await this.lockParty(em, order.partyId);
      const paidAt = new Date();
      const paid = await em.update(Order, { id: order.id, status: OrderStatus.PENDING }, { status: OrderStatus.PAID, paidAt });
      if (paid.affected) {
        await em.increment(Party, { id: order.partyId }, 'paidCount', 1);
        const party = await em.findOneByOrFail(Party, { id: order.partyId });
        await this.payments.recordPay(em, order, tradeNo, raw);
        await this.ledger.income(em, order, party);
        return { id: order.id, late: false };
      }
      // 座位已释放但用户其实付了钱：转入退款，避免吞钱。这笔钱没进营销账本，所以不用冲回
      const claimed = await em.update(Order, { id: order.id, status: OrderStatus.CANCELLED }, { ...this.startRefund('订单已关闭后才收到付款，自动退款'), paidAt });
      if (claimed.affected) await this.payments.recordPay(em, order, tradeNo, raw);
      return { id: order.id, late: !!claimed.affected };
    });
    if (late) {
      this.logger.warn(`订单 ${orderNo} 关闭后收到付款，自动退款`);
      await this.processRefund(id);
    }
    return this.orders.findOneByOrFail({ id });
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
      await this.lockParty(em, order.partyId);
      const upd = await em.update(Order, { id: order.id, status: OrderStatus.PENDING }, { status, refundReason: reason });
      if (!upd.affected) return null;
      await this.decrementSeat(em, order.partyId, false);
      return em.findOneByOrFail(Order, { id: order.id });
    });
  }

  /** 进入「退款中」要写的字段。refundNextAt 设为现在，进程此刻崩溃也会被定时任务接手 */
  private startRefund(reason: string) {
    return { status: OrderStatus.REFUNDING, refundReason: reason.slice(0, 255), refundNextAt: new Date(), refundAttempts: 0, refundAccepted: false, refundError: null };
  }

  /**
   * 已支付订单退款（用户取消 / 局取消 / 售后）。
   * 先把订单置为 refunding，再调支付渠道；只有渠道确认到账才变成 refunded，失败由定时任务重试。
   */
  async refundOne(order: Order, reason: string, freeSeat: boolean) {
    const claimed = await this.ds.transaction(async (em) => {
      await this.lockParty(em, order.partyId);
      const upd = await em.update(Order, { id: order.id, status: In([OrderStatus.PAID, OrderStatus.COMPLETED]) }, this.startRefund(reason));
      if (!upd.affected) return false;
      const party = await em.findOneByOrFail(Party, { id: order.partyId });
      await this.ledger.reversal(em, order, party);
      if (freeSeat) await this.decrementSeat(em, order.partyId, true);
      return true;
    });
    if (!claimed) return null;
    await this.processRefund(order.id);
    return this.orders.findOneByOrFail({ id: order.id });
  }

  /** 处理一笔退款：发起或查询结果。可安全重复调用，不会重复退钱 */
  async processRefund(orderId: number): Promise<void> {
    const order = await this.orders.findOneBy({ id: orderId, status: OrderStatus.REFUNDING });
    if (!order) return;
    const attempt = order.refundAttempts + 1;
    // 抢占：同一次只允许一个请求 / 实例处理。间隔 2、4、8… 分钟，最长 6 小时；进程中途退出也会按此时间重试
    const next = new Date(Date.now() + Math.min(2 ** Math.min(attempt, 10), 360) * 60_000);
    const claim = await this.orders.update({ id: orderId, status: OrderStatus.REFUNDING, refundAttempts: order.refundAttempts }, { refundAttempts: attempt, refundNextAt: next });
    if (!claim.affected) return;

    try {
      const res = await this.payments.refund(order);
      if (res.status === 'success') {
        await this.ds.transaction(async (em) => {
          await this.lockParty(em, order.partyId);
          const done = await em.update(Order, { id: orderId, status: OrderStatus.REFUNDING }, { status: OrderStatus.REFUNDED, refundAccepted: true, refundNextAt: null, refundError: null });
          if (done.affected) await this.payments.recordRefund(em, order, res);
        });
        return;
      }
      if (res.status === 'processing') {
        await this.orders.update({ id: orderId, status: OrderStatus.REFUNDING }, { refundAccepted: true, refundError: null });
        return;
      }
      // 渠道明确失败（如用户银行卡已注销）：需要人工在商户平台处理，之后继续查询结果
      await this.failRefund(order, true, `支付渠道退款失败，需人工处理：${res.raw}`);
    } catch (e) {
      await this.failRefund(order, order.refundAccepted, (e as Error).message);
    }
  }

  private async failRefund(order: Order, refundAccepted: boolean, message: string) {
    this.logger.error(`退款未完成 ${order.orderNo}: ${message}`);
    await this.orders.update({ id: order.id, status: OrderStatus.REFUNDING }, { refundAccepted, refundError: message.slice(0, 255) });
  }

  /** 定时任务：重试到期的退款；并补退「局已取消但订单仍是已支付」的漏网订单（如取消途中进程退出） */
  async retryRefunds() {
    const stranded = await this.orders.find({ where: { status: OrderStatus.PAID, party: { status: PartyStatus.CANCELLED } }, take: 100 });
    for (const o of stranded) await this.refundOne(o, '局已取消', false);
    const due = await this.orders.find({ where: { status: OrderStatus.REFUNDING, refundNextAt: LessThanOrEqual(new Date()) }, order: { refundNextAt: 'ASC' }, take: 100 });
    for (const o of due) await this.processRefund(o.id);
    return stranded.length + due.length;
  }

  /**
   * 事务里改订单状态前，先锁住所属的局。
   * 改 orders.status 会触发外键检查，对局加共享锁；多人同时付款时各持共享锁又都要改局的人数，就会死锁。
   * 用一次不改变数据的 UPDATE 加锁，MySQL 和 SQLite 都适用。
   */
  lockParty(em: EntityManager, partyId: number) {
    return em.createQueryBuilder().update(Party).set({ joinedCount: () => 'joinedCount' }).where('id = :id', { id: partyId }).execute();
  }

  private async decrementSeat(em: EntityManager, partyId: number, paid: boolean) {
    await em.decrement(Party, { id: partyId }, 'joinedCount', 1);
    if (paid) await em.decrement(Party, { id: partyId }, 'paidCount', 1);
    await em
      .createQueryBuilder()
      .update(Party)
      .set({ status: PartyStatus.OPEN })
      .where('id = :id AND status = :st AND joinedCount + offlineCount < maxPeople', { id: partyId, st: PartyStatus.FULL })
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

  /** 须在已锁住该局的事务里调用 */
  async completeParty(em: EntityManager, partyId: number) {
    await em.update(Order, { partyId, status: OrderStatus.PAID }, { status: OrderStatus.COMPLETED });
  }

  findByNo(orderNo: string) {
    return this.orders.findOneBy({ orderNo });
  }
}
