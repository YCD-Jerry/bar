import { Column, Entity, Index } from 'typeorm';
import { Base } from './base';
import { UserRole } from '../common/enums';

@Entity('users')
export class User extends Base {
  /** 微信小程序 openid */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, nullable: true })
  openid!: string | null;

  /** 微信开放平台 unionid：小程序和 APP 打通同一用户的关键 */
  @Index({ unique: true })
  @Column({ type: 'varchar', length: 64, nullable: true })
  unionid!: string | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 64, default: '' })
  nickname!: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  avatar!: string;

  /** 0 未知 1 男 2 女，部分局有男女比例要求 */
  @Column({ type: 'int', default: 0 })
  gender!: number;

  @Column({ type: 'varchar', length: 16, default: UserRole.USER })
  role!: UserRole;

  /** 酒类消费需年满 18 岁，正式上线前接入实名核验 */
  @Column({ type: 'boolean', default: false })
  realNameVerified!: boolean;
}
