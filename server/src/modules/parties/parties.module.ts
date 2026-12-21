import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organizer, Party, User } from '../../entities';
import { OrdersModule } from '../orders/orders.module';
import { SettlementsModule } from '../settlements/settlements.module';
import { OrganizerController, PartiesController } from './parties.controller';
import { PartiesService } from './parties.service';

@Module({
  imports: [TypeOrmModule.forFeature([Party, Organizer, User]), OrdersModule, SettlementsModule],
  controllers: [PartiesController, OrganizerController],
  providers: [PartiesService],
  exports: [PartiesService],
})
export class PartiesModule {}
