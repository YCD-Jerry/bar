import { Column, Entity, Index } from 'typeorm';
import { Base } from './base';
import { AfterSaleStatus } from '../common/enums';

/** 售后工单：到场无座、货不对板、乱加价等，平台介入处理 */
@Entity('after_sales')
export class AfterSale extends Base {
  @Index()
  @Column({ type: 'int' })
  orderId!: number;

  @Column({ type: 'int' })
  userId!: number;

  /** no_seat / not_as_described / overcharge / other */
  @Column({ type: 'varchar', length: 32 })
  category!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'simple-json', nullable: true })
  images!: string[] | null;

  @Column({ type: 'varchar', length: 16, default: AfterSaleStatus.OPEN })
  status!: AfterSaleStatus;

  @Column({ type: 'text', nullable: true })
  resolution!: string | null;
}
