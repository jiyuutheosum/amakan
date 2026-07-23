import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { PhotosService } from './photos/photos.service';
import { EditHistoryService } from './edit-history/edit-history.service';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [StorageModule],
  controllers: [OrdersController],
  providers: [OrdersService, PhotosService, EditHistoryService],
  exports: [OrdersService],
})
export class OrdersModule {}
