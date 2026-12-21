import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';
import { RequirePerm } from '../../common/auth.decorators';
import { Perm } from '../../common/permissions';
import { StatsService } from './stats.service';

class RangeDto {
  /** 默认最近 7 天 */
  @IsOptional() @Type(() => Date) @IsDate() from?: Date;
  @IsOptional() @Type(() => Date) @IsDate() to?: Date;
}
const range = (q: RangeDto) => ({ from: q.from ?? new Date(Date.now() - 7 * 86_400_000), to: q.to ?? new Date(Date.now() + 60_000) });

@ApiTags('运营后台 · 数据')
@RequirePerm(Perm.STATS_VIEW)
@Controller('admin/stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get('overview') overview(@Query() q: RangeDto) { return this.stats.overview(range(q)); }
  @Get('daily') daily(@Query() q: RangeDto) { return this.stats.daily(range(q)); }
  @Get('pages') pages(@Query() q: RangeDto) { return this.stats.pages(range(q)); }
  @Get('events') events(@Query() q: RangeDto) { return this.stats.events(range(q)); }
  @Get('funnel') funnel(@Query() q: RangeDto) { return this.stats.funnel(range(q)); }
  @Get('platforms') platforms(@Query() q: RangeDto) { return this.stats.platforms(range(q)); }
}
