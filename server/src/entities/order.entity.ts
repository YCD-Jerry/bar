import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Base } from './base';
import { OrderStatus } from '../common/enums';
import { Party } from './party.entity';
import { User } from './user.entity';

@Entity('orders')
@Index(['partyId', 'status'])
@Index(['userId', 'status'])
export class Order extends Base {
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 32 })
  orderNo!: string;

  @Column({ type: 'int' })
  userId!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Column({ type: 'int' })
  partyId!: number;

  @ManyToOne(() => Party)
  @JoinColumn({ name: 'partyId' })
  party?: Party;

  /** 用户实付（分） */
  @Column({ type: 'int' })
  amount!: number;

  /** 营销应得（分）= organizerPrice - B 端服务费 */
  @Column({ type: 'int' })
  organizerAmount!: number;

  /** 平台收入（分）= amount - organizerAmount */
  @Column({ type: 'int' })
  platformAmount!: number;

  @Column({ type: 'varchar', length: 16, default: OrderStatus.PENDING })
  status!: OrderStatus;

  @Column({ type: 'datetime' })
  payExpireAt!: Date;

  @Column({ type: 'datetime', nullable: true })
  paidAt!: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  refundReason!: string | null;
}
