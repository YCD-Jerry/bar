import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * 埋点事件（产品使用数据）。前端批量上报，后台据此统计使用次数、日活、页面访问、转化漏斗。
 * 数据量大了以后：按月分表或迁到腾讯云 CLS / ClickHouse，统计接口不用改调用方。
 */
@Entity('analytics_events')
@Index(['event', 'createdAt'])
@Index(['createdAt'])
@Index(['userId', 'createdAt'])
export class AnalyticsEvent {
  @PrimaryGeneratedColumn()
  id!: number;

  /** 登录用户才有 */
  @Column({ type: 'int', nullable: true })
  userId!: number | null;

  /** 设备匿名 ID（前端首次启动生成并持久化），用于统计未登录用户 */
  @Column({ type: 'varchar', length: 64 })
  deviceId!: string;

  /** app_launch / page_view / party_view / map_open / game_play / share ... */
  @Column({ type: 'varchar', length: 48 })
  event!: string;

  @Column({ type: 'varchar', length: 128, default: '' })
  page!: string;

  @Column({ type: 'simple-json', nullable: true })
  props!: Record<string, unknown> | null;

  /** mp-weixin / app / h5 */
  @Column({ type: 'varchar', length: 16, default: '' })
  platform!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
