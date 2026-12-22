import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CacheService } from '../../common/cache.service';
import { OrdersService } from '../orders/orders.service';
import { PartiesService } from '../parties/parties.service';

/** 定时任务。多实例部署时用 Redis 锁保证同一时刻只有一个实例在跑。 */
@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);
  constructor(private readonly orders: OrdersService, private readonly parties: PartiesService, private readonly cache: CacheService) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async tick() {
    if (!(await this.cache.tryLock('cron:tick', 50))) return;
    try {
      const expired = await this.orders.expirePending();
      const settled = await this.parties.settleDeadlines();
      const finished = await this.parties.finishPast();
      const refunds = await this.orders.retryRefunds();
      if (expired + settled + finished + refunds) this.logger.log(`超时订单 ${expired}，截止结算 ${settled}，结束 ${finished}，退款处理 ${refunds}`);
    } catch (e) {
      this.logger.error(e);
    }
  }
}
