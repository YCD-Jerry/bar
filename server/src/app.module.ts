import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration from './config/configuration';
import { ENTITIES } from './entities';
import { createDataSource } from './database/data-source';
import { CommonModule } from './common/common.module';
import { AuthGuard } from './common/auth.guard';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BarsModule } from './modules/bars/bars.module';
import { PartiesModule } from './modules/parties/parties.module';
import { OrdersModule } from './modules/orders/orders.module';
import { AfterSalesModule } from './modules/after-sales/after-sales.module';
import { GamesModule } from './modules/games/games.module';
import { AdminModule } from './modules/admin/admin.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    TypeOrmModule.forRootAsync({
      dataSourceFactory: createDataSource,
      inject: [ConfigService],
      useFactory: (c: ConfigService) =>
        c.get('db.type') === 'better-sqlite3'
          ? { type: 'better-sqlite3', database: c.get('db.name')!, entities: ENTITIES, synchronize: true }
          : {
              type: 'mysql',
              host: c.get('db.host'),
              port: c.get('db.port'),
              username: c.get('db.user'),
              password: c.get('db.password'),
              database: c.get('db.name'),
              charset: 'utf8mb4', // 支持 emoji 昵称
              timezone: '+08:00',
              entities: ENTITIES,
              synchronize: c.get('db.sync'),
              ...(c.get('db.ssl') ? { ssl: { rejectUnauthorized: true } } : {}),
              extra: { allowPublicKeyRetrieval: c.get('db.allowPublicKeyRetrieval') },
            },
    }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({ secret: c.get('jwt.secret'), signOptions: { expiresIn: c.get('jwt.expiresIn') } }),
    }),
    ScheduleModule.forRoot(),
    CommonModule,
    AuthModule,
    UsersModule,
    BarsModule,
    PartiesModule,
    OrdersModule,
    AfterSalesModule,
    GamesModule,
    AdminModule,
    TasksModule,
    AnalyticsModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
