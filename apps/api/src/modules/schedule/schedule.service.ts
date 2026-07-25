import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MonthQueryDto } from './dto/month-query.dto';
import { DayQueryDto } from './dto/day-query.dto';
import { CreateBlockedDateDto } from './dto/create-blocked-date.dto';

export interface CashSummary {
  totalDue: number;
  totalCollected: number;
  totalRemaining: number;
}

interface OrderForCashSummary {
  totalPrice: { toNumber(): number };
  paymentStatus: string;
  downPaymentAmount: { toNumber(): number } | null;
}

interface OrderForCapacity extends OrderForCashSummary {
  dueDate: Date | null;
  estimatedHours: { toNumber(): number } | null;
}

export interface DaySummary {
  date: string;
  orderCount: number;
  totalHours: number | null;
  isBlocked: boolean;
  isOverCapacity: boolean;
  cashSummary: CashSummary;
}

interface WorkspaceCapacity {
  capacityModel: string;
  dailyCapacity: number | null;
  dailyCapacityHours: { toNumber(): number } | null;
}

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseDateKey(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

/**
 * Order-derived only — never a finance ledger. "Collected" is an
 * approximation from the fields Orders already tracks (paymentStatus +
 * downPaymentAmount), not a transaction-level reconciliation.
 */
function computeCashSummary(orders: OrderForCashSummary[]): CashSummary {
  let totalDue = 0;
  let totalCollected = 0;
  for (const order of orders) {
    const price = order.totalPrice.toNumber();
    totalDue += price;
    if (order.paymentStatus === 'FULLY_PAID') {
      totalCollected += price;
    } else if (order.paymentStatus === 'DOWNPAYMENT_RECEIVED') {
      totalCollected += order.downPaymentAmount?.toNumber() ?? 0;
    }
  }
  return { totalDue, totalCollected, totalRemaining: totalDue - totalCollected };
}

function computeOverCapacity(
  workspace: WorkspaceCapacity,
  orderCount: number,
  totalHours: number | null,
  isBlocked: boolean,
): boolean {
  switch (workspace.capacityModel) {
    case 'FIXED':
      return workspace.dailyCapacity != null && orderCount > workspace.dailyCapacity;
    case 'DURATION':
      return workspace.dailyCapacityHours != null && (totalHours ?? 0) > workspace.dailyCapacityHours.toNumber();
    case 'MANUAL':
      return isBlocked;
    default:
      return false;
  }
}

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  async getMonth(workspaceId: string, query: MonthQueryDto) {
    const workspace = await this.prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });

    const monthStart = new Date(Date.UTC(query.year, query.month - 1, 1));
    const monthEnd = new Date(Date.UTC(query.year, query.month, 1));

    const orders = await this.prisma.order.findMany({
      where: { workspaceId, dueDate: { gte: monthStart, lt: monthEnd }, stage: { not: 'CANCELLED' } },
    });

    const blockedDates =
      workspace.capacityModel === 'MANUAL'
        ? await this.prisma.blockedDate.findMany({
            where: { workspaceId, date: { gte: monthStart, lt: monthEnd } },
          })
        : [];
    const blockedSet = new Set(blockedDates.map((b: { date: Date }) => toDateKey(b.date)));

    const ordersByDay = new Map<string, OrderForCapacity[]>();
    for (const order of orders as OrderForCapacity[]) {
      if (!order.dueDate) continue;
      const key = toDateKey(order.dueDate);
      const bucket = ordersByDay.get(key) ?? [];
      bucket.push(order);
      ordersByDay.set(key, bucket);
    }

    const daysInMonth = new Date(Date.UTC(query.year, query.month, 0)).getUTCDate();
    const days: DaySummary[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const key = toDateKey(new Date(Date.UTC(query.year, query.month - 1, day)));
      const dayOrders = ordersByDay.get(key) ?? [];
      const totalHours =
        workspace.capacityModel === 'DURATION'
          ? dayOrders.reduce((sum, o) => sum + (o.estimatedHours?.toNumber() ?? 0), 0)
          : null;
      const isBlocked = blockedSet.has(key);

      days.push({
        date: key,
        orderCount: dayOrders.length,
        totalHours,
        isBlocked,
        isOverCapacity: computeOverCapacity(workspace, dayOrders.length, totalHours, isBlocked),
        cashSummary: computeCashSummary(dayOrders),
      });
    }

    return {
      capacityModel: workspace.capacityModel,
      dailyCapacity: workspace.dailyCapacity,
      dailyCapacityHours: workspace.dailyCapacityHours ? workspace.dailyCapacityHours.toNumber() : null,
      days,
    };
  }

  async getDay(workspaceId: string, query: DayQueryDto) {
    const date = parseDateKey(query.date);
    const nextDate = new Date(date);
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);

    const orders = await this.prisma.order.findMany({
      where: { workspaceId, dueDate: { gte: date, lt: nextDate }, stage: { not: 'CANCELLED' } },
      orderBy: { createdAt: 'desc' },
    });

    return { orders, cashSummary: computeCashSummary(orders as OrderForCashSummary[]) };
  }

  async createBlockedDate(workspaceId: string, dto: CreateBlockedDateDto) {
    const date = parseDateKey(dto.date);
    return this.prisma.blockedDate.upsert({
      where: { workspaceId_date: { workspaceId, date } },
      create: { workspaceId, date, reason: dto.reason },
      update: { reason: dto.reason },
    });
  }

  async removeBlockedDate(workspaceId: string, dateKey: string): Promise<void> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
      throw new BadRequestException('Date must be YYYY-MM-DD.');
    }
    await this.prisma.blockedDate.deleteMany({ where: { workspaceId, date: parseDateKey(dateKey) } });
  }
}
