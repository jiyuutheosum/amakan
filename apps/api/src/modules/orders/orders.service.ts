import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { InputJsonValue } from '@prisma/client/runtime/library';
import { ZodError } from 'zod';
import {
  validateCategoryFields,
  type Category,
  type DownPaymentPolicy,
  type OrderStage,
} from '@amakan/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { EditHistoryService, type FieldSnapshot } from './edit-history/edit-history.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { UpdateProductionStatusDto } from './dto/update-production-status.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

interface OrderRecord {
  category: string;
  customerName: string;
  customerPhone: string;
  totalPrice: { toString(): string };
  dueDate: Date | null;
  notes: string | null;
  estimatedHours: { toString(): string } | null;
  categoryFields: unknown;
  stage: string;
  productionStatus: string;
  paymentStatus: string;
  downPaymentPolicy: string;
  downPaymentAmount: { toNumber(): number; toString(): string } | null;
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly editHistory: EditHistoryService,
  ) {}

  async create(workspaceId: string, actorId: string, dto: CreateOrderDto) {
    const categoryFields = this.validateFields(dto.category, dto.categoryFields);
    this.assertDownPayment(dto.downPaymentPolicy ?? 'UNSET', dto.downPaymentAmount);

    return this.prisma.order.create({
      data: {
        workspaceId,
        createdById: actorId,
        category: dto.category,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        totalPrice: dto.totalPrice,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        notes: dto.notes,
        downPaymentPolicy: dto.downPaymentPolicy,
        downPaymentAmount: dto.downPaymentAmount,
        estimatedHours: dto.estimatedHours,
        categoryFields: categoryFields as InputJsonValue,
      },
    });
  }

  findAll(workspaceId: string, filters: { stage?: OrderStage; category?: Category } = {}) {
    return this.prisma.order.findMany({
      where: { workspaceId, stage: filters.stage, category: filters.category },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(workspaceId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, workspaceId },
      include: {
        photos: { orderBy: { createdAt: 'desc' } },
        editHistory: { orderBy: { createdAt: 'desc' }, include: { actor: true } },
        createdBy: true,
      },
    });
    if (!order) throw new NotFoundException('Order not found.');
    return order;
  }

  async update(workspaceId: string, actorId: string, orderId: string, dto: UpdateOrderDto) {
    const existing = await this.findOrThrow(workspaceId, orderId);
    const category = (dto.category ?? existing.category) as Category;

    let categoryFields = existing.categoryFields as Record<string, unknown>;
    if (dto.categoryFields !== undefined) {
      categoryFields = this.validateFields(category, dto.categoryFields);
    } else if (dto.category && dto.category !== existing.category) {
      categoryFields = this.validateFields(category, existing.categoryFields);
    }

    const before = this.snapshot(existing);
    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        category: dto.category,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        totalPrice: dto.totalPrice,
        dueDate: dto.dueDate === undefined ? undefined : dto.dueDate === null ? null : new Date(dto.dueDate),
        notes: dto.notes,
        estimatedHours: dto.estimatedHours,
        categoryFields: categoryFields as InputJsonValue,
      },
    });
    await this.editHistory.logChanges(orderId, actorId, before, this.snapshot(updated));
    return updated;
  }

  async updateStage(workspaceId: string, actorId: string, orderId: string, dto: UpdateStageDto) {
    const existing = await this.findOrThrow(workspaceId, orderId);
    const before = this.snapshot(existing);
    const updated = await this.prisma.order.update({ where: { id: orderId }, data: { stage: dto.stage } });
    await this.editHistory.logChanges(orderId, actorId, before, this.snapshot(updated));
    return updated;
  }

  async updateProductionStatus(
    workspaceId: string,
    actorId: string,
    orderId: string,
    dto: UpdateProductionStatusDto,
  ) {
    const existing = await this.findOrThrow(workspaceId, orderId);
    const before = this.snapshot(existing);
    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: { productionStatus: dto.productionStatus },
    });
    await this.editHistory.logChanges(orderId, actorId, before, this.snapshot(updated));
    return updated;
  }

  async updatePayment(workspaceId: string, actorId: string, orderId: string, dto: UpdatePaymentDto) {
    const existing = await this.findOrThrow(workspaceId, orderId);
    const nextPolicy = (dto.downPaymentPolicy ?? existing.downPaymentPolicy) as DownPaymentPolicy;

    let downPaymentAmount: number | null | undefined = dto.downPaymentAmount;
    if (nextPolicy === 'NOT_REQUIRED') {
      downPaymentAmount = null;
    } else if (downPaymentAmount === undefined) {
      downPaymentAmount = existing.downPaymentAmount ? existing.downPaymentAmount.toNumber() : undefined;
    }
    this.assertDownPayment(nextPolicy, downPaymentAmount ?? undefined);

    const before = this.snapshot(existing);
    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        downPaymentPolicy: dto.downPaymentPolicy,
        downPaymentAmount,
        paymentStatus: dto.paymentStatus,
      },
    });
    await this.editHistory.logChanges(orderId, actorId, before, this.snapshot(updated));
    return updated;
  }

  async remove(workspaceId: string, orderId: string): Promise<void> {
    const existing = await this.findOrThrow(workspaceId, orderId);
    if (existing.stage !== 'INQUIRY' && existing.stage !== 'NEGOTIATING') {
      throw new ConflictException('Confirmed orders are never deleted — mark it Finished or Cancelled instead.');
    }
    await this.prisma.order.delete({ where: { id: orderId } });
  }

  private async findOrThrow(workspaceId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({ where: { id: orderId, workspaceId } });
    if (!order) throw new NotFoundException('Order not found.');
    return order;
  }

  private validateFields(category: Category, raw: unknown) {
    try {
      return validateCategoryFields(category, raw);
    } catch (error) {
      if (error instanceof ZodError) {
        throw new BadRequestException(error.issues.map((issue) => issue.message).join(', '));
      }
      throw error;
    }
  }

  private assertDownPayment(policy: DownPaymentPolicy, amount: number | null | undefined): void {
    if (policy === 'REQUIRED' && (amount === null || amount === undefined)) {
      throw new BadRequestException('Enter a down payment amount.');
    }
  }

  private snapshot(order: OrderRecord): FieldSnapshot {
    return {
      category: order.category,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      totalPrice: order.totalPrice.toString(),
      dueDate: order.dueDate ? order.dueDate.toISOString() : null,
      notes: order.notes ?? null,
      estimatedHours: order.estimatedHours ? order.estimatedHours.toString() : null,
      categoryFields: JSON.stringify(order.categoryFields ?? {}),
      stage: order.stage,
      productionStatus: order.productionStatus,
      paymentStatus: order.paymentStatus,
      downPaymentPolicy: order.downPaymentPolicy,
      downPaymentAmount: order.downPaymentAmount ? order.downPaymentAmount.toString() : null,
    };
  }
}
