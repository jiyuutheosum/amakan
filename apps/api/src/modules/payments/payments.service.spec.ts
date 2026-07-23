import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { MayaService } from './maya.service';

function decimal(value: number) {
  return { toNumber: () => value };
}

describe('PaymentsService', () => {
  let prisma: any;
  let orders: jest.Mocked<Pick<OrdersService, 'updatePayment'>>;
  let maya: jest.Mocked<Pick<MayaService, 'createCheckout' | 'getCheckoutStatus'>>;
  let service: PaymentsService;

  beforeEach(() => {
    prisma = {
      order: { findFirst: jest.fn() },
      payment: { create: jest.fn(), update: jest.fn(), findUnique: jest.fn(), aggregate: jest.fn() },
    };
    orders = { updatePayment: jest.fn() };
    maya = { createCheckout: jest.fn(), getCheckoutStatus: jest.fn() };
    service = new PaymentsService(prisma as PrismaService, orders as unknown as OrdersService, maya as unknown as MayaService);
  });

  describe('createPaymentLink', () => {
    it('throws NotFoundException when the order is missing', async () => {
      prisma.order.findFirst.mockResolvedValue(null);
      await expect(service.createPaymentLink('ws-1', 'order-1', { type: 'DOWNPAYMENT' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('rejects a down payment link when the order has no down payment required', async () => {
      prisma.order.findFirst.mockResolvedValue({
        id: 'order-1',
        downPaymentPolicy: 'UNSET',
        downPaymentAmount: null,
        totalPrice: decimal(500),
      });
      await expect(service.createPaymentLink('ws-1', 'order-1', { type: 'DOWNPAYMENT' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('creates a down payment checkout for the configured amount', async () => {
      prisma.order.findFirst.mockResolvedValue({
        id: 'order-1',
        customerName: 'Ben',
        downPaymentPolicy: 'REQUIRED',
        downPaymentAmount: decimal(150),
        totalPrice: decimal(500),
      });
      prisma.payment.create.mockResolvedValue({ id: 'pay-1' });
      maya.createCheckout.mockResolvedValue({ checkoutId: 'chk_1', redirectUrl: 'https://pay.maya.ph/chk_1' });

      const result = await service.createPaymentLink('ws-1', 'order-1', { type: 'DOWNPAYMENT' });

      expect(prisma.payment.create).toHaveBeenCalledWith({
        data: { orderId: 'order-1', type: 'DOWNPAYMENT', amount: 150, status: 'PENDING' },
      });
      expect(maya.createCheckout).toHaveBeenCalledWith(
        expect.objectContaining({ referenceNumber: 'pay-1', orderId: 'order-1', amount: 150 }),
      );
      expect(prisma.payment.update).toHaveBeenCalledWith({
        where: { id: 'pay-1' },
        data: { mayaCheckoutId: 'chk_1', checkoutUrl: 'https://pay.maya.ph/chk_1' },
      });
      expect(result).toEqual({ checkoutUrl: 'https://pay.maya.ph/chk_1' });
    });

    it('creates a balance checkout for the remaining amount after prior paid payments', async () => {
      prisma.order.findFirst.mockResolvedValue({
        id: 'order-1',
        customerName: 'Ben',
        downPaymentPolicy: 'REQUIRED',
        downPaymentAmount: decimal(150),
        totalPrice: decimal(500),
      });
      prisma.payment.aggregate.mockResolvedValue({ _sum: { amount: decimal(150) } });
      prisma.payment.create.mockResolvedValue({ id: 'pay-2' });
      maya.createCheckout.mockResolvedValue({ checkoutId: 'chk_2', redirectUrl: 'https://pay.maya.ph/chk_2' });

      await service.createPaymentLink('ws-1', 'order-1', { type: 'BALANCE' });

      expect(prisma.payment.create).toHaveBeenCalledWith({
        data: { orderId: 'order-1', type: 'BALANCE', amount: 350, status: 'PENDING' },
      });
    });

    it('rejects a balance link when there is nothing left to collect', async () => {
      prisma.order.findFirst.mockResolvedValue({
        id: 'order-1',
        downPaymentPolicy: 'REQUIRED',
        downPaymentAmount: decimal(500),
        totalPrice: decimal(500),
      });
      prisma.payment.aggregate.mockResolvedValue({ _sum: { amount: decimal(500) } });
      await expect(service.createPaymentLink('ws-1', 'order-1', { type: 'BALANCE' })).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('handleCheckoutNotification', () => {
    it('throws NotFoundException for an unknown checkout id', async () => {
      prisma.payment.findUnique.mockResolvedValue(null);
      await expect(service.handleCheckoutNotification('chk_missing')).rejects.toThrow(NotFoundException);
    });

    it('is a no-op if the payment was already reconciled', async () => {
      prisma.payment.findUnique.mockResolvedValue({ id: 'pay-1', status: 'PAID' });
      await service.handleCheckoutNotification('chk_1');
      expect(maya.getCheckoutStatus).not.toHaveBeenCalled();
    });

    it('does nothing while Maya still reports an unresolved status', async () => {
      prisma.payment.findUnique.mockResolvedValue({ id: 'pay-1', status: 'PENDING', type: 'DOWNPAYMENT' });
      maya.getCheckoutStatus.mockResolvedValue('PENDING' as any);
      await service.handleCheckoutNotification('chk_1');
      expect(prisma.payment.update).not.toHaveBeenCalled();
      expect(orders.updatePayment).not.toHaveBeenCalled();
    });

    it('marks a failed payment without touching the order', async () => {
      prisma.payment.findUnique.mockResolvedValue({ id: 'pay-1', status: 'PENDING', type: 'DOWNPAYMENT' });
      maya.getCheckoutStatus.mockResolvedValue('PAYMENT_FAILED' as any);
      await service.handleCheckoutNotification('chk_1');
      expect(prisma.payment.update).toHaveBeenCalledWith({ where: { id: 'pay-1' }, data: { status: 'FAILED' } });
      expect(orders.updatePayment).not.toHaveBeenCalled();
    });

    it('marks a down payment as received on the order when Maya confirms success', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 'pay-1',
        status: 'PENDING',
        type: 'DOWNPAYMENT',
        amount: decimal(150),
        order: { id: 'order-1', workspaceId: 'ws-1', createdById: 'user-1' },
      });
      maya.getCheckoutStatus.mockResolvedValue('PAYMENT_SUCCESS' as any);

      await service.handleCheckoutNotification('chk_1');

      expect(prisma.payment.update).toHaveBeenCalledWith({ where: { id: 'pay-1' }, data: { status: 'PAID' } });
      expect(orders.updatePayment).toHaveBeenCalledWith('ws-1', 'user-1', 'order-1', {
        paymentStatus: 'DOWNPAYMENT_RECEIVED',
        downPaymentPolicy: 'REQUIRED',
        downPaymentAmount: 150,
      });
    });

    it('marks the order fully paid when a balance payment succeeds', async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: 'pay-2',
        status: 'PENDING',
        type: 'BALANCE',
        amount: decimal(350),
        order: { id: 'order-1', workspaceId: 'ws-1', createdById: 'user-1' },
      });
      maya.getCheckoutStatus.mockResolvedValue('PAYMENT_SUCCESS' as any);

      await service.handleCheckoutNotification('chk_2');

      expect(orders.updatePayment).toHaveBeenCalledWith('ws-1', 'user-1', 'order-1', {
        paymentStatus: 'FULLY_PAID',
      });
    });
  });
});
