import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminAuditLog, AfterSale, AnalyticsEvent, Order, Organizer, Party, User } from '../../entities';
import { BarsModule } from '../bars/bars.module';
import { OrdersModule } from '../orders/orders.module';
import { PartiesModule } from '../parties/parties.module';
import { AdminController } from './admin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Organizer, User, AfterSale, Order, Party, AnalyticsEvent, AdminAuditLog]), BarsModule, OrdersModule, PartiesModule],
  controllers: [AdminController],
})
export class AdminModule {}
