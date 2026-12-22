import { Inject, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Order, Payment } from '../../entities';
import { PaymentType } from '../../common/enums';
import { PAY_PROVIDER, PayProvider, PrepayInput, RefundResult } from './pay-provider';

/** 支付渠道的薄封装 + 流水记录。不修改订单状态（订单状态由 OrdersService 负责）。 */
@Injectable()
export class PaymentsService {
  constructor(@Inject(PAY_PROVIDER) private readonly provider: PayProvider) {}

  get providerName() {
    return this.provider.name;
  }

  prepay(input: PrepayInput) {
    return this.provider.prepay(input);
  }

  parseNotify(headers: Record<string, string>, rawBody: string) {
    return this.provider.parseNotify(headers, rawBody);
  }

  recordPay(em: EntityManager, order: Order, tradeNo: string, raw: string) {
    return em.save(Payment, { orderId: order.id, type: PaymentType.PAY, provider: this.provider.name, tradeNo, amount: order.amount, status: 'success', raw });
  }

  /** 向渠道发起退款；已受理过的只查询结果 */
  refund(order: Order) {
    const refundNo = `R${order.orderNo}`;
    if (order.refundAccepted) return this.provider.queryRefund(refundNo);
    return this.provider.refund({ orderNo: order.orderNo, refundNo, amount: order.amount, total: order.amount, reason: order.refundReason ?? '退款' });
  }

  recordRefund(em: EntityManager, order: Order, res: RefundResult) {
    return em.save(Payment, { orderId: order.id, type: PaymentType.REFUND, provider: this.provider.name, tradeNo: res.refundId, amount: order.amount, status: 'success', raw: res.raw });
  }
}
