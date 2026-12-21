import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** 管理员操作日志：所有后台写操作自动记录，谁、什么时候、对什么、做了什么 */
@Entity('admin_audit_logs')
@Index(['adminId', 'createdAt'])
export class AdminAuditLog {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  adminId!: number;

  /** 例如 PUT /api/admin/organizers/3 */
  @Column({ type: 'varchar', length: 128 })
  action!: string;

  @Column({ type: 'simple-json', nullable: true })
  detail!: Record<string, unknown> | null;

  @Column({ type: 'varchar', length: 64, default: '' })
  ip!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
