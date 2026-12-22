import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../../entities';
import { PaymentsModule } from '../payments/payments.module';
import { SettlementsModule } from '../settlements/settlements.module';
import { OrdersController, PaymentNotifyController } from './orders.controller';
import { PickupService } from './pickup.service';
import { OrdersService } from './orders.service';

@Module({
  imports: [TypeOrmModule.forFeature([Order]), PaymentsModule, SettlementsModule],
  controllers: [OrdersController, PaymentNotifyController],
  providers: [OrdersService, PickupService],
  exports: [OrdersService, PickupService],
})
export class OrdersModule {}
