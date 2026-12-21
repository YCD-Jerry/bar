import { Column, Entity, Index } from 'typeorm';
import { Base } from './base';

/** 酒吧，同时也是「上海酒鬼地图」上的点位 */
@Entity('bars')
export class Bar extends Base {
  @Column({ type: 'varchar', length: 64 })
  name!: string;

  /** 行政区：静安 / 徐汇 / 黄浦 ... */
  @Index()
  @Column({ type: 'varchar', length: 16, default: '' })
  district!: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  address!: string;

  /** 坐标系统一 GCJ-02（腾讯/高德/微信 wx.getLocation type=gcj02），不要存 WGS-84 */
  @Column({ type: 'double', default: 0 })
  lat!: number;

  @Column({ type: 'double', default: 0 })
  lng!: number;

  @Column({ type: 'varchar', length: 255, default: '' })
  coverUrl!: string;

  /** 标签：["夜店","Livehouse","清吧"] */
  @Column({ type: 'simple-json', nullable: true })
  tags!: string[] | null;

  /** 人均消费（分），用于地图展示 */
  @Column({ type: 'int', default: 0 })
  avgPrice!: number;

  @Column({ type: 'varchar', length: 64, default: '' })
  openHours!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  /** 是否出现在酒鬼地图（地图可包含未入驻酒吧） */
  @Column({ type: 'boolean', default: true })
  showOnMap!: boolean;

  /** 是否已入驻（有营销可发局） */
  @Column({ type: 'boolean', default: false })
  partnered!: boolean;
}
