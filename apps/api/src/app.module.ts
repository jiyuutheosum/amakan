import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './common/redis/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { WorkspacesModule } from './modules/workspaces/workspaces.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ScheduleModule } from './modules/schedule/schedule.module';
import { AmaModule } from './modules/ama/ama.module';
import { BillingModule } from './modules/billing/billing.module';
import { StrategyModule } from './modules/strategy/strategy.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    RedisModule,
    HealthModule,
    AuthModule,
    WorkspacesModule,
    OrdersModule,
    PaymentsModule,
    ScheduleModule,
    AmaModule,
    BillingModule,
    StrategyModule,
  ],
})
export class AppModule {}
