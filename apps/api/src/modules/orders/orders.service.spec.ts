import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { EditHistoryService } from './edit-history/edit-history.service';
import { PrismaService } from '../../prisma/prisma.service';

function decimal(value: number) {
  return { toString: () => value.toFixed(2), toNumber: () => value };
}

const baseOrder = {
  id: 'order-1',
  workspaceId: 'ws-1',
  category: 'CRAFTS_SOUVENIRS',
  customerName: 'Ben',
  customerPhone: '+639171234567',
  stage: 'INQUIRY',
  productionStatus: 'NOT_STARTED',
  paymentStatus: 'UNPAID',
  downPaymentPolicy: 'UNSET',
  downPaymentAmount: null,
  totalPrice: decimal(500),
  dueDate: null,
  notes: null,
  categoryFields: { itemType: 'resin keychain', quantity: 10, fulfillmentMethod: 'PICKUP' },
};

describe('OrdersService', () => {
  let prisma: any;
  let editHistory: jest.Mocked<Pick<EditHistoryService, 'logChanges'>>;
  let service: OrdersService;

  beforeEach(() => {
    prisma = {
      order: { create: jest.fn(), findMany: jest.fn(), findFirst: jest.fn(), update: jest.fn(), delete: jest.fn() },
    };
    editHistory = { logChanges: jest.fn() };
    service = new OrdersService(prisma as PrismaService, editHistory as unknown as EditHistoryService);
  });

  describe('create', () => {
    const dto = {
      category: 'CRAFTS_SOUVENIRS' as const,
      customerName: 'Ben',
      customerPhone: '+639171234567',
      totalPrice: 500,
      categoryFields: { itemType: 'resin keychain', quantity: 10, fulfillmentMethod: 'PICKUP' as const },
    };

    it('rejects category fields that fail validation', async () => {
      await expect(
        service.create('ws-1', 'user-1', { ...dto, categoryFields: { fulfillmentMethod: 'PICKUP' } }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.order.create).not.toHaveBeenCalled();
    });

    it('rejects a REQUIRED down payment policy with no amount', async () => {
      await expect(service.create('ws-1', 'user-1', { ...dto, downPaymentPolicy: 'REQUIRED' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('creates the order with validated category fields', async () => {
      prisma.order.create.mockResolvedValue({ ...baseOrder });
      await service.create('ws-1', 'user-1', dto);
      expect(prisma.order.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            workspaceId: 'ws-1',
            createdById: 'user-1',
            categoryFields: dto.categoryFields,
          }),
        }),
      );
    });
  });

  describe('findOne', () => {
    it('throws NotFoundException when the order is missing or in a different workspace', async () => {
      prisma.order.findFirst.mockResolvedValue(null);
      await expect(service.findOne('ws-1', 'order-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('re-validates category fields when only the category changes', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder, categoryFields: {} });
      await expect(service.update('ws-1', 'user-1', 'order-1', { category: 'FOOD_BAKED_GOODS' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('logs changed fields via EditHistoryService', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder });
      prisma.order.update.mockResolvedValue({ ...baseOrder, notes: 'Rush order' });
      await service.update('ws-1', 'user-1', 'order-1', { notes: 'Rush order' });
      expect(editHistory.logChanges).toHaveBeenCalledWith(
        'order-1',
        'user-1',
        expect.objectContaining({ notes: null }),
        expect.objectContaining({ notes: 'Rush order' }),
      );
    });
  });

  describe('updatePayment', () => {
    it('rejects REQUIRED with no amount available anywhere', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder });
      await expect(
        service.updatePayment('ws-1', 'user-1', 'order-1', { downPaymentPolicy: 'REQUIRED' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('clears the amount when policy becomes NOT_REQUIRED', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder, downPaymentPolicy: 'REQUIRED', downPaymentAmount: decimal(100) });
      prisma.order.update.mockResolvedValue({ ...baseOrder, downPaymentPolicy: 'NOT_REQUIRED', downPaymentAmount: null });
      await service.updatePayment('ws-1', 'user-1', 'order-1', { downPaymentPolicy: 'NOT_REQUIRED' });
      expect(prisma.order.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ downPaymentAmount: null }) }),
      );
    });

    it('accepts REQUIRED with an amount provided in this call', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder });
      prisma.order.update.mockResolvedValue({ ...baseOrder, downPaymentPolicy: 'REQUIRED', downPaymentAmount: decimal(150) });
      await service.updatePayment('ws-1', 'user-1', 'order-1', {
        downPaymentPolicy: 'REQUIRED',
        downPaymentAmount: 150,
      });
      expect(prisma.order.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ downPaymentAmount: 150 }) }),
      );
    });
  });

  describe('remove', () => {
    it('allows deleting an INQUIRY order', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder, stage: 'INQUIRY' });
      await service.remove('ws-1', 'order-1');
      expect(prisma.order.delete).toHaveBeenCalledWith({ where: { id: 'order-1' } });
    });

    it('rejects deleting a CONFIRMED order', async () => {
      prisma.order.findFirst.mockResolvedValue({ ...baseOrder, stage: 'CONFIRMED' });
      await expect(service.remove('ws-1', 'order-1')).rejects.toThrow(ConflictException);
      expect(prisma.order.delete).not.toHaveBeenCalled();
    });
  });
});
