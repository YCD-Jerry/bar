import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Order, Payment } from '../../entities';
import { PaymentType } from '../../common/enums';
import { PAY_PROVIDER, PayProvider, PrepayInput } from './pay-provider';

/** 支付渠道的薄封装 + 流水记录。不修改订单状态（订单状态由 OrdersService 负责）。 */
@Injectable()
export class PaymentsService {
  constructor(
    @Inject(PAY_PROVIDER) private readonly provider: PayProvider,
    @InjectRepository(Payment) private readonly payments: Repository<Payment>,
  ) {}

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

  /** 原路退款并记流水 */
  async refund(order: Order, reason: string) {
    const res = await this.provider.refund({ orderNo: order.orderNo, refundNo: `R${order.orderNo}`, amount: order.amount, total: order.amount, reason });
    await this.payments.save({ orderId: order.id, type: PaymentType.REFUND, provider: this.provider.name, tradeNo: res.refundId, amount: order.amount, status: 'success', raw: res.raw });
    return res;
  }
}
