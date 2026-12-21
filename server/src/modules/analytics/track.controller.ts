import { Body, Controller, HttpCode, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsObject, IsOptional, IsString, Matches, MaxLength, ValidateNested } from 'class-validator';
import { Repository } from 'typeorm';
import { Public } from '../../common/auth.decorators';
import { CacheService } from '../../common/cache.service';
import { AnalyticsEvent, User } from '../../entities';

class TrackItem {
  @IsString() @Matches(/^[a-z0-9_]{1,48}$/) event!: string;
  @IsOptional() @IsString() @MaxLength(128) page?: string;
  @IsOptional() @IsObject() props?: Record<string, unknown>;
}

class TrackDto {
  @IsString() @Matches(/^[A-Za-z0-9_-]{8,64}$/) deviceId!: string;
  @IsIn(['mp-weixin', 'app', 'h5', 'web']) platform!: string;
  @IsArray() @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => TrackItem) events!: TrackItem[];
}

/** 埋点上报：前端每隔几秒或切后台时批量发送 */
@ApiTags('埋点')
@Controller('track')
export class TrackController {
  constructor(
    @InjectRepository(AnalyticsEvent) private readonly events: Repository<AnalyticsEvent>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly cache: CacheService,
  ) {}

  @Public()
  @Post()
  @HttpCode(200)
  async track(@Req() req: { user?: { sub: number } }, @Body() dto: TrackDto) {
    // 简单限流：每设备每 2 秒一批
    if (!(await this.cache.tryLock(`track:rl:${dto.deviceId}`, 2))) return { accepted: 0 };
    const userId = req.user?.sub ?? null;
    await this.events.save(
      dto.events.map((e) => this.events.create({ userId, deviceId: dto.deviceId, platform: dto.platform, event: e.event, page: e.page ?? '', props: e.props ?? null })),
      { chunk: 50 },
    );
    // 每用户 10 分钟最多更新一次活跃时间
    if (userId && (await this.cache.tryLock(`active:${userId}`, 600))) await this.users.update(userId, { lastActiveAt: new Date() });
    return { accepted: dto.events.length };
  }
}
