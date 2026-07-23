import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { PaymentLinkResponse, PaymentType } from '@amakan/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { MayaService } from './maya.service';
import { CreatePaymentLinkDto } from './dto/create-payment-link.dto';

interface OrderForAmount {
  id: string;
  downPaymentPolicy: string;
  downPaymentAmount: { toNumber(): number } | null;
  totalPrice: { toNumber(): number };
}

type ResolvedStatus = 'PAID' | 'FAILED' | 'CANCELLED' | 'EXPIRED';

const STATUS_MAP: Record<string, ResolvedStatus | undefined> = {
  PAYMENT_SUCCESS: 'PAID',
  PAYMENT_FAILED: 'FAILED',
  PAYMENT_CANCELLED: 'CANCELLED',
  PAYMENT_EXPIRED: 'EXPIRED',
};

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly orders: OrdersService,
    private readonly maya: MayaService,
  ) {}

  async createPaymentLink(
    workspaceId: string,
    orderId: string,
    dto: CreatePaymentLinkDto,
  ): Promise<PaymentLinkResponse> {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, workspaceId } });
    if (!order) throw new NotFoundException('Order not found.');

    const amount = await this.resolveAmount(order, dto.type);

    const payment = await this.prisma.payment.create({
      data: { orderId, type: dto.type, amount, status: 'PENDING' },
    });

    const { checkoutId, redirectUrl } = await this.maya.createCheckout({
      referenceNumber: payment.id,
      orderId,
      amount,
      description:
        dto.type === 'DOWNPAYMENT' ? `Down payment — ${order.customerName}` : `Balance — ${order.customerName}`,
    });

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { mayaCheckoutId: checkoutId, checkoutUrl: redirectUrl },
    });

    return { checkoutUrl: redirectUrl };
  }

  /**
   * Called by the webhook controller with the checkoutId from Maya's
   * notification body. Re-verifies status via Maya's own API rather than
   * trusting the webhook payload (Maya's classic Checkout webhooks aren't
   * signed), and is idempotent since Maya may deliver the same event twice.
   */
  async handleCheckoutNotification(checkoutId: string): Promise<void> {
    const payment = await this.prisma.payment.findUnique({
      where: { mayaCheckoutId: checkoutId },
      include: { order: true },
    });
    if (!payment) throw new NotFoundException('Unknown checkout.');
    if (payment.status !== 'PENDING') return;

    const verifiedStatus = await this.maya.getCheckoutStatus(checkoutId);
    const resolved = STATUS_MAP[verifiedStatus];
    if (!resolved) return;

    await this.prisma.payment.update({ where: { id: payment.id }, data: { status: resolved } });
    if (resolved !== 'PAID') return;

    const { order } = payment;
    await this.orders.updatePayment(order.workspaceId, order.createdById, order.id, {
      paymentStatus: payment.type === 'DOWNPAYMENT' ? 'DOWNPAYMENT_RECEIVED' : 'FULLY_PAID',
      ...(payment.type === 'DOWNPAYMENT'
        ? { downPaymentPolicy: 'REQUIRED' as const, downPaymentAmount: payment.amount.toNumber() }
        : {}),
    });
  }

  private async resolveAmount(order: OrderForAmount, type: PaymentType): Promise<number> {
    if (type === 'DOWNPAYMENT') {
      if (order.downPaymentPolicy !== 'REQUIRED' || !order.downPaymentAmount) {
        throw new BadRequestException('This order has no down payment to collect.');
      }
      return order.downPaymentAmount.toNumber();
    }

    const paid = await this.prisma.payment.aggregate({
      where: { orderId: order.id, status: 'PAID' },
      _sum: { amount: true },
    });
    const remaining = order.totalPrice.toNumber() - (paid._sum.amount?.toNumber() ?? 0);
    if (remaining <= 0) {
      throw new BadRequestException('Nothing left to collect on this order.');
    }
    return remaining;
  }
}
