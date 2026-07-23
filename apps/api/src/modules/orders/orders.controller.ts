import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import type { AuthTokenPayload, Category, OrderStage } from '@amakan/shared-types';
import { OrdersService } from './orders.service';
import { PhotosService } from './photos/photos.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { UpdateProductionStatusDto } from './dto/update-production-status.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { PresignPhotoDto } from './dto/presign-photo.dto';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';

@Controller('orders')
@UseGuards(WorkspaceGuard)
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly photos: PhotosService,
  ) {}

  @Post()
  create(@CurrentUser() payload: AuthTokenPayload, @Body() dto: CreateOrderDto) {
    return this.orders.create(payload.workspaceId as string, payload.sub, dto);
  }

  @Get()
  findAll(
    @CurrentUser() payload: AuthTokenPayload,
    @Query('stage') stage?: OrderStage,
    @Query('category') category?: Category,
  ) {
    return this.orders.findAll(payload.workspaceId as string, { stage, category });
  }

  @Get(':id')
  findOne(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string) {
    return this.orders.findOne(payload.workspaceId as string, id);
  }

  @Patch(':id')
  update(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string, @Body() dto: UpdateOrderDto) {
    return this.orders.update(payload.workspaceId as string, payload.sub, id, dto);
  }

  @Patch(':id/stage')
  updateStage(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string, @Body() dto: UpdateStageDto) {
    return this.orders.updateStage(payload.workspaceId as string, payload.sub, id, dto);
  }

  @Patch(':id/production-status')
  updateProductionStatus(
    @CurrentUser() payload: AuthTokenPayload,
    @Param('id') id: string,
    @Body() dto: UpdateProductionStatusDto,
  ) {
    return this.orders.updateProductionStatus(payload.workspaceId as string, payload.sub, id, dto);
  }

  @Patch(':id/payment')
  updatePayment(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string, @Body() dto: UpdatePaymentDto) {
    return this.orders.updatePayment(payload.workspaceId as string, payload.sub, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string) {
    return this.orders.remove(payload.workspaceId as string, id);
  }

  @Post(':id/photos/presign')
  presignPhoto(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string, @Body() dto: PresignPhotoDto) {
    return this.photos.createUploadUrl(payload.workspaceId as string, id, dto);
  }

  @Post(':id/photos')
  createPhoto(@CurrentUser() payload: AuthTokenPayload, @Param('id') id: string, @Body() dto: CreatePhotoDto) {
    return this.photos.create(payload.workspaceId as string, id, payload.sub, dto);
  }

  @Delete(':id/photos/:photoId')
  @HttpCode(204)
  removePhoto(
    @CurrentUser() payload: AuthTokenPayload,
    @Param('id') id: string,
    @Param('photoId') photoId: string,
  ) {
    return this.photos.remove(payload.workspaceId as string, id, photoId);
  }
}
