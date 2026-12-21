import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bar, Party } from '../../entities';
import { BarsController } from './bars.controller';
import { BarsService } from './bars.service';

@Module({
  imports: [TypeOrmModule.forFeature([Bar, Party])],
  controllers: [BarsController],
  providers: [BarsService],
  exports: [BarsService],
})
export class BarsModule {}
