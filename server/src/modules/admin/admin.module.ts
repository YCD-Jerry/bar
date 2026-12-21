import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AfterSale, Order, Organizer, User } from '../../entities';
import { BarsModule } from '../bars/bars.module';
import { OrdersModule } from '../orders/orders.module';
import { AdminController } from './admin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Organizer, User, AfterSale, Order]), BarsModule, OrdersModule],
  controllers: [AdminController],
})
export class AdminModule {}
