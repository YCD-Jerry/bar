import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsEvent, User } from '../../entities';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';
import { TrackController } from './track.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AnalyticsEvent, User])],
  controllers: [TrackController, StatsController],
  providers: [StatsService],
})
export class AnalyticsModule {}
