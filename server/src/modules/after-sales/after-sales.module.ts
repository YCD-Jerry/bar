import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AfterSale } from '../../entities';
import { OrdersModule } from '../orders/orders.module';
import { AfterSalesController } from './after-sales.controller';

@Module({ imports: [TypeOrmModule.forFeature([AfterSale]), OrdersModule], controllers: [AfterSalesController] })
export class AfterSalesModule {}
