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

  // ---- 到店接人（见 pickup.service） ----

  /** 客人选的到店时间 */
  @Column({ type: 'datetime', nullable: true })
  arriveAt!: Date | null;

  /** 客人点「我到了」的时间 */
  @Column({ type: 'datetime', nullable: true })
  arrivedAt!: Date | null;

  /** 组局人核验动态码、确认接到的时间 */
  @Column({ type: 'datetime', nullable: true })
  verifiedAt!: Date | null;

  /** 核验人的用户 id */
  @Column({ type: 'int', nullable: true })
  verifiedBy!: number | null;

  // ---- 退款处理（仅 status=refunding 时有意义） ----

  /** 支付渠道是否已受理退款：受理后只查询结果，不重复发起 */
  @Column({ type: 'boolean', default: false })
  refundAccepted!: boolean;

  @Column({ type: 'int', default: 0 })
  refundAttempts!: number;

  /** 到这个时间后，定时任务会再处理一次 */
  @Index()
  @Column({ type: 'datetime', nullable: true })
  refundNextAt!: Date | null;

  /** 最近一次失败原因，只给后台看 */
  @Column({ type: 'varchar', length: 255, nullable: true })
  refundError!: string | null;
}
