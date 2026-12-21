import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsInt, IsString, Matches, Max, Min } from 'class-validator';
import { Repository } from 'typeorm';
import { CurrentUser, JwtUser, Public } from '../../common/auth.decorators';
import { CacheService } from '../../common/cache.service';
import { GameScore } from '../../entities';

class SubmitScoreDto {
  @IsString() @Matches(/^[a-z0-9_-]{1,32}$/) gameKey!: string;
  @IsInt() @Min(0) @Max(10_000_000) score!: number;
}

/**
 * 引流小游戏：游戏本身在前端（canvas），后端只存分数和排行榜。
 * TODO: 防刷分（服务端签名的对局 token / 合理性校验）。
 */
@ApiTags('小游戏')
@Controller('games')
export class GamesController {
  constructor(@InjectRepository(GameScore) private readonly scores: Repository<GameScore>, private readonly cache: CacheService) {}

  @Post('scores')
  async submit(@CurrentUser() u: JwtUser, @Body() dto: SubmitScoreDto) {
    if (!(await this.cache.tryLock(`game:rl:${u.sub}`, 3))) return { accepted: false };
    await this.scores.save({ userId: u.sub, gameKey: dto.gameKey, score: dto.score });
    return { accepted: true };
  }

  @Public()
  @Get(':gameKey/leaderboard')
  async leaderboard(@Param('gameKey') gameKey: string) {
    return this.scores
      .createQueryBuilder('s')
      .innerJoin('users', 'u', 'u.id = s.userId')
      .select('s.userId', 'userId')
      .addSelect('MAX(s.score)', 'best')
      .addSelect('u.nickname', 'nickname')
      .addSelect('u.avatar', 'avatar')
      .where('s.gameKey = :gameKey', { gameKey })
      .groupBy('s.userId')
      .addGroupBy('u.nickname')
      .addGroupBy('u.avatar')
      .orderBy('best', 'DESC')
      .limit(50)
      .getRawMany();
  }
}
