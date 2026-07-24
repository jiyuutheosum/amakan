import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { AmaController } from './ama.controller';
import { NudgesService } from './nudges/nudges.service';
import { NudgesProcessor, NUDGES_QUEUE } from './nudges/nudges.processor';
import { NudgesSchedulerService } from './nudges/nudges-scheduler.service';
import { PushService } from './push/push.service';
import { ScheduleModule } from '../schedule/schedule.module';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [
    ScheduleModule,
    BillingModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // BullMQ Workers issue blocking commands, which require this to be null
        // on the connection — a separate ioredis instance from the app-wide
        // RedisService (which is used for OTP/session, not queueing).
        connection: new Redis(config.get<string>('REDIS_URL', 'redis://localhost:6379'), {
          maxRetriesPerRequest: null,
        }),
      }),
    }),
    BullModule.registerQueue({ name: NUDGES_QUEUE }),
  ],
  controllers: [AmaController],
  providers: [NudgesService, NudgesProcessor, NudgesSchedulerService, PushService],
})
export class AmaModule {}
