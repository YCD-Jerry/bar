import { Column, Entity, Index, JoinColumn, ManyToOne, VersionColumn } from 'typeorm';
import { Base } from './base';
import { PartyStatus } from '../common/enums';
import { Bar } from './bar.entity';
import { Organizer } from './organizer.entity';

/** 一个「局」：营销买断某酒吧卡座后发布，用户报名拼座 */
@Entity('parties')
@Index(['status', 'startAt'])
export class Party extends Base {
  @Column({ type: 'int' })
  organizerId!: number;

  @ManyToOne(() => Organizer)
  @JoinColumn({ name: 'organizerId' })
  organizer?: Organizer;

  @Column({ type: 'int' })
  barId!: number;

  @ManyToOne(() => Bar)
  @JoinColumn({ name: 'barId' })
  bar?: Bar;

  @Column({ type: 'varchar', length: 64 })
  title!: string;

  /** 卡座 / 散台 / 包厢 */
  @Column({ type: 'varchar', length: 32, default: '卡座' })
  tableType!: string;

  /** 营销买断卡座的成本（分），仅组局人/后台可见，用于计算回本进度 */
  @Column({ type: 'int', default: 0 })
  tableCost!: number;

  /** 用户每人支付价（分）= 组局人报价 + 平台服务费 */
  @Column({ type: 'int' })
  userPrice!: number;

  /** 组局人每人报价（分）。平台服务费 = userPrice - organizerPrice */
  @Column({ type: 'int' })
  organizerPrice!: number;

  @Column({ type: 'int', default: 1 })
  minPeople!: number;

  @Column({ type: 'int' })
  maxPeople!: number;

  /** 组局人在线下已经约好的人，不走平台付款。只占座位，不算进成局人数 */
  @Column({ type: 'int', default: 0 })
  offlineCount!: number;

  /** 线上已占座人数（含待支付），加上 offlineCount 不能超过 maxPeople */
  @Column({ type: 'int', default: 0 })
  joinedCount!: number;

  /** 已付款人数，用于判断是否成局 */
  @Column({ type: 'int', default: 0 })
  paidCount!: number;

  @Column({ type: 'datetime' })
  startAt!: Date;

  /** 报名截止时间：到点后已付款 ≥ minPeople 则成局，否则自动取消并退款 */
  @Column({ type: 'datetime' })
  deadlineAt!: Date;

  @Column({ type: 'varchar', length: 16, default: PartyStatus.OPEN })
  status!: PartyStatus;

  /** 可选到店时间，ISO 字符串，已排序。改版前发的局为空，按开场时间算 */
  @Column({ type: 'simple-json', nullable: true })
  slots!: string[] | null;

  /** 集合点，报名前就能看到 */
  @Column({ type: 'varchar', length: 120, default: '' })
  meetPoint!: string;

  /** 联系方式至少填一项，只给付了款的客人看（见 public-view） */
  @Column({ type: 'varchar', length: 20, default: '' })
  contactPhone!: string;

  @Column({ type: 'varchar', length: 64, default: '' })
  contactWechat!: string;

  /** 包含酒水、男女比例、着装等说明 */
  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @VersionColumn()
  version!: number;
}
