import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PhotosService } from './photos.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { R2Service } from '../../storage/r2.service';
import { BillingService } from '../../billing/billing.service';

describe('PhotosService', () => {
  let prisma: any;
  let r2: jest.Mocked<Pick<R2Service, 'createUploadUrl' | 'publicUrl' | 'deleteObject'>>;
  let billing: jest.Mocked<Pick<BillingService, 'assertPhotoUploadAllowed'>>;
  let service: PhotosService;

  beforeEach(() => {
    prisma = {
      order: { findFirst: jest.fn() },
      orderPhoto: { create: jest.fn(), findFirst: jest.fn(), delete: jest.fn() },
    };
    r2 = {
      createUploadUrl: jest.fn().mockResolvedValue('https://r2.example.com/signed'),
      publicUrl: jest.fn().mockReturnValue('https://cdn.example.com/orders/order-1/photo.jpg'),
      deleteObject: jest.fn(),
    };
    billing = { assertPhotoUploadAllowed: jest.fn().mockResolvedValue(undefined) };
    service = new PhotosService(prisma as PrismaService, r2 as unknown as R2Service, billing as unknown as BillingService);
  });

  describe('createUploadUrl', () => {
    it('rejects when the order does not belong to the workspace', async () => {
      prisma.order.findFirst.mockResolvedValue(null);
      await expect(
        service.createUploadUrl('ws-1', 'order-1', { contentType: 'image/jpeg', fileName: 'cake.jpg' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('rejects once the workspace is at its photo storage cap', async () => {
      prisma.order.findFirst.mockResolvedValue({ id: 'order-1' });
      billing.assertPhotoUploadAllowed.mockRejectedValue(new ForbiddenException('Photo storage limit reached'));
      await expect(
        service.createUploadUrl('ws-1', 'order-1', { contentType: 'image/jpeg', fileName: 'cake.jpg' }),
      ).rejects.toThrow(ForbiddenException);
      expect(r2.createUploadUrl).not.toHaveBeenCalled();
    });

    it('returns a presigned URL with a sanitized, namespaced key', async () => {
      prisma.order.findFirst.mockResolvedValue({ id: 'order-1' });
      const result = await service.createUploadUrl('ws-1', 'order-1', {
        contentType: 'image/jpeg',
        fileName: 'my cake!!.jpg',
      });
      expect(billing.assertPhotoUploadAllowed).toHaveBeenCalledWith('ws-1');
      expect(result.uploadUrl).toBe('https://r2.example.com/signed');
      expect(result.key).toMatch(/^orders\/order-1\/[a-f0-9-]+-my-cake--\.jpg$/);
    });
  });

  describe('create', () => {
    it('stores the photo record with its annotation and resolved URL', async () => {
      prisma.order.findFirst.mockResolvedValue({ id: 'order-1' });
      prisma.orderPhoto.create.mockResolvedValue({ id: 'photo-1' });
      await service.create('ws-1', 'order-1', 'user-1', { key: 'orders/order-1/photo.jpg', annotation: 'Front view' });
      expect(prisma.orderPhoto.create).toHaveBeenCalledWith({
        data: {
          orderId: 'order-1',
          r2Key: 'orders/order-1/photo.jpg',
          url: 'https://cdn.example.com/orders/order-1/photo.jpg',
          annotation: 'Front view',
          uploadedById: 'user-1',
        },
      });
    });
  });

  describe('remove', () => {
    it('throws when the photo does not exist on that order', async () => {
      prisma.order.findFirst.mockResolvedValue({ id: 'order-1' });
      prisma.orderPhoto.findFirst.mockResolvedValue(null);
      await expect(service.remove('ws-1', 'order-1', 'photo-1')).rejects.toThrow(NotFoundException);
    });

    it('deletes the R2 object and the DB record', async () => {
      prisma.order.findFirst.mockResolvedValue({ id: 'order-1' });
      prisma.orderPhoto.findFirst.mockResolvedValue({ id: 'photo-1', r2Key: 'orders/order-1/photo.jpg' });
      await service.remove('ws-1', 'order-1', 'photo-1');
      expect(r2.deleteObject).toHaveBeenCalledWith('orders/order-1/photo.jpg');
      expect(prisma.orderPhoto.delete).toHaveBeenCalledWith({ where: { id: 'photo-1' } });
    });
  });
});
