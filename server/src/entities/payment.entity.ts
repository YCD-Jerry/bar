import { Column, Entity, Index } from 'typeorm';
import { Base } from './base';
import { PaymentType } from '../common/enums';

/** 支付/退款流水，原样保存第三方回调，便于对账 */
@Entity('payments')
export class Payment extends Base {
  @Index()
  @Column({ type: 'int' })
  orderId!: number;

  @Column({ type: 'varchar', length: 16 })
  type!: PaymentType;

  @Column({ type: 'varchar', length: 16 })
  provider!: string;

  /** 微信 transaction_id / refund_id */
  @Index()
  @Column({ type: 'varchar', length: 64, default: '' })
  tradeNo!: string;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'varchar', length: 16 })
  status!: string;

  @Column({ type: 'text', nullable: true })
  raw!: string | null;
}
