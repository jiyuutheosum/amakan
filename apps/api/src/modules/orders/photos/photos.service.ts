import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../../../prisma/prisma.service';
import { R2Service } from '../../storage/r2.service';
import { BillingService } from '../../billing/billing.service';
import { PresignPhotoDto } from '../dto/presign-photo.dto';
import { CreatePhotoDto } from '../dto/create-photo.dto';

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-');
}

@Injectable()
export class PhotosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly r2: R2Service,
    private readonly billing: BillingService,
  ) {}

  async createUploadUrl(workspaceId: string, orderId: string, dto: PresignPhotoDto) {
    await this.assertOrderInWorkspace(workspaceId, orderId);
    await this.billing.assertPhotoUploadAllowed(workspaceId);
    const key = `orders/${orderId}/${randomUUID()}-${sanitizeFileName(dto.fileName)}`;
    const uploadUrl = await this.r2.createUploadUrl(key, dto.contentType);
    return { uploadUrl, key };
  }

  async create(workspaceId: string, orderId: string, actorId: string, dto: CreatePhotoDto) {
    await this.assertOrderInWorkspace(workspaceId, orderId);
    return this.prisma.orderPhoto.create({
      data: {
        orderId,
        r2Key: dto.key,
        url: this.r2.publicUrl(dto.key),
        annotation: dto.annotation,
        uploadedById: actorId,
      },
    });
  }

  async remove(workspaceId: string, orderId: string, photoId: string): Promise<void> {
    await this.assertOrderInWorkspace(workspaceId, orderId);
    const photo = await this.prisma.orderPhoto.findFirst({ where: { id: photoId, orderId } });
    if (!photo) throw new NotFoundException('Photo not found.');
    await this.r2.deleteObject(photo.r2Key);
    await this.prisma.orderPhoto.delete({ where: { id: photoId } });
  }

  private async assertOrderInWorkspace(workspaceId: string, orderId: string): Promise<void> {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, workspaceId }, select: { id: true } });
    if (!order) throw new NotFoundException('Order not found.');
  }
}
