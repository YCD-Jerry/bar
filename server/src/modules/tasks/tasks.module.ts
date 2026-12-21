import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module';
import { PartiesModule } from '../parties/parties.module';
import { TasksService } from './tasks.service';

@Module({ imports: [OrdersModule, PartiesModule], providers: [TasksService] })
export class TasksModule {}
