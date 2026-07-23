import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { MayaWebhookController } from './maya-webhook.controller';
import { PaymentsService } from './payments.service';
import { MayaService } from './maya.service';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [OrdersModule],
  controllers: [PaymentsController, MayaWebhookController],
  providers: [PaymentsService, MayaService],
})
export class PaymentsModule {}
