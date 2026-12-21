import { Column, Entity, Index } from 'typeorm';
import { Base } from './base';

/** 引流小游戏分数（排行榜） */
@Entity('game_scores')
@Index(['gameKey', 'score'])
export class GameScore extends Base {
  @Column({ type: 'int' })
  userId!: number;

  @Column({ type: 'varchar', length: 32 })
  gameKey!: string;

  @Column({ type: 'int' })
  score!: number;
}
