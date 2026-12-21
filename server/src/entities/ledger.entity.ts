import { Column, Entity, Index } from 'typeorm';
import { Base } from './base';
import { LedgerStatus, LedgerType } from '../common/enums';

/** 营销收入账本：每笔用户付款 → 一条 income；退款 → 一条 reversal。活动结束后转为可提现。 */
@Entity('ledger_entries')
@Index(['organizerId', 'status'])
export class LedgerEntry extends Base {
  @Column({ type: 'int' })
  organizerId!: number;

  @Column({ type: 'int' })
  orderId!: number;

  @Column({ type: 'int' })
  partyId!: number;

  /** 正数入账，负数冲回（分） */
  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'varchar', length: 16 })
  type!: LedgerType;

  @Column({ type: 'varchar', length: 16, default: LedgerStatus.PENDING })
  status!: LedgerStatus;
}
