import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PhotosService } from './photos/photos.service';
import { EditHistoryService } from './edit-history/edit-history.service';
import { StorageModule } from '../storage/storage.module';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [StorageModule, BillingModule],
  controllers: [OrdersController],
  providers: [OrdersService, PhotosService, EditHistoryService],
  exports: [OrdersService],
})
export class OrdersModule {}
