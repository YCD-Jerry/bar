import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { Base } from './base';
import { OrganizerStatus } from '../common/enums';
import { User } from './user.entity';
import { Bar } from './bar.entity';

/** B 端组局人（酒吧在职营销）资料 */
@Entity('organizers')
export class Organizer extends Base {
  @Index({ unique: true })
  @Column({ type: 'int' })
  userId!: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user?: User;

  /** 所属酒吧 */
  @Column({ type: 'int' })
  barId!: number;

  @ManyToOne(() => Bar)
  @JoinColumn({ name: 'barId' })
  bar?: Bar;

  @Column({ type: 'varchar', length: 32 })
  realName!: string;

  @Column({ type: 'varchar', length: 64, default: '' })
  wechatId!: string;

  @Column({ type: 'varchar', length: 16, default: OrganizerStatus.PENDING })
  status!: OrganizerStatus;
}
