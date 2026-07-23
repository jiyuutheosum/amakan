import { BadRequestException } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { PrismaService } from '../../prisma/prisma.service';

function decimal(value: number) {
  return { toNumber: () => value };
}

function order(overrides: Record<string, unknown> = {}) {
  return {
    totalPrice: decimal(500),
    paymentStatus: 'UNPAID',
    downPaymentAmount: null,
    dueDate: new Date('2026-07-10T00:00:00.000Z'),
    estimatedHours: null,
    ...overrides,
  };
}

describe('ScheduleService', () => {
  let prisma: any;
  let service: ScheduleService;

  beforeEach(() => {
    prisma = {
      workspace: { findUniqueOrThrow: jest.fn() },
      order: { findMany: jest.fn() },
      blockedDate: { findMany: jest.fn(), upsert: jest.fn(), deleteMany: jest.fn() },
    };
    service = new ScheduleService(prisma as PrismaService);
  });

  describe('getMonth', () => {
    it('flags a FIXED-capacity day as over capacity once order count exceeds the limit', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        capacityModel: 'FIXED',
        dailyCapacity: 2,
        dailyCapacityHours: null,
      });
      prisma.order.findMany.mockResolvedValue([order(), order(), order()]);
      prisma.blockedDate.findMany.mockResolvedValue([]);

      const result = await service.getMonth('ws-1', { year: 2026, month: 7 });
      const day10 = result.days.find((d) => d.date === '2026-07-10')!;

      expect(day10.orderCount).toBe(3);
      expect(day10.isOverCapacity).toBe(true);
      expect(result.days).toHaveLength(31);
    });

    it('sums estimated hours for the DURATION model and flags overage', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        capacityModel: 'DURATION',
        dailyCapacity: null,
        dailyCapacityHours: decimal(6),
      });
      prisma.order.findMany.mockResolvedValue([
        order({ estimatedHours: decimal(4) }),
        order({ estimatedHours: decimal(3) }),
      ]);
      prisma.blockedDate.findMany.mockResolvedValue([]);

      const result = await service.getMonth('ws-1', { year: 2026, month: 7 });
      const day10 = result.days.find((d) => d.date === '2026-07-10')!;

      expect(day10.totalHours).toBe(7);
      expect(day10.isOverCapacity).toBe(true);
    });

    it('flags a MANUAL-model day as over capacity only when explicitly blocked', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      });
      prisma.order.findMany.mockResolvedValue([order()]);
      prisma.blockedDate.findMany.mockResolvedValue([{ date: new Date('2026-07-10T00:00:00.000Z') }]);

      const result = await service.getMonth('ws-1', { year: 2026, month: 7 });
      const day10 = result.days.find((d) => d.date === '2026-07-10')!;
      const day11 = result.days.find((d) => d.date === '2026-07-11')!;

      expect(day10.isBlocked).toBe(true);
      expect(day10.isOverCapacity).toBe(true);
      expect(day11.isBlocked).toBe(false);
      expect(day11.isOverCapacity).toBe(false);
    });

    it('excludes cancelled orders from the query', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      });
      prisma.order.findMany.mockResolvedValue([]);
      prisma.blockedDate.findMany.mockResolvedValue([]);

      await service.getMonth('ws-1', { year: 2026, month: 7 });

      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ stage: { not: 'CANCELLED' } }) }),
      );
    });

    it('computes a cash summary per day from order-derived fields only', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      });
      prisma.order.findMany.mockResolvedValue([
        order({ totalPrice: decimal(1000), paymentStatus: 'FULLY_PAID' }),
        order({ totalPrice: decimal(500), paymentStatus: 'DOWNPAYMENT_RECEIVED', downPaymentAmount: decimal(150) }),
        order({ totalPrice: decimal(300), paymentStatus: 'UNPAID' }),
      ]);
      prisma.blockedDate.findMany.mockResolvedValue([]);

      const result = await service.getMonth('ws-1', { year: 2026, month: 7 });
      const day10 = result.days.find((d) => d.date === '2026-07-10')!;

      expect(day10.cashSummary).toEqual({ totalDue: 1800, totalCollected: 1150, totalRemaining: 650 });
    });
  });

  describe('getDay', () => {
    it('returns orders due that day with a cash summary', async () => {
      prisma.order.findMany.mockResolvedValue([order({ totalPrice: decimal(500), paymentStatus: 'FULLY_PAID' })]);

      const result = await service.getDay('ws-1', { date: '2026-07-10' });

      expect(prisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            workspaceId: 'ws-1',
            dueDate: { gte: new Date('2026-07-10T00:00:00.000Z'), lt: new Date('2026-07-11T00:00:00.000Z') },
          }),
        }),
      );
      expect(result.cashSummary).toEqual({ totalDue: 500, totalCollected: 500, totalRemaining: 0 });
    });
  });

  describe('createBlockedDate', () => {
    it('upserts a blocked date for the workspace', async () => {
      await service.createBlockedDate('ws-1', { date: '2026-07-10', reason: 'Fully booked' });
      expect(prisma.blockedDate.upsert).toHaveBeenCalledWith({
        where: { workspaceId_date: { workspaceId: 'ws-1', date: new Date('2026-07-10T00:00:00.000Z') } },
        create: { workspaceId: 'ws-1', date: new Date('2026-07-10T00:00:00.000Z'), reason: 'Fully booked' },
        update: { reason: 'Fully booked' },
      });
    });
  });

  describe('removeBlockedDate', () => {
    it('rejects a malformed date', async () => {
      await expect(service.removeBlockedDate('ws-1', 'not-a-date')).rejects.toThrow(BadRequestException);
    });

    it('deletes the blocked date for the workspace', async () => {
      await service.removeBlockedDate('ws-1', '2026-07-10');
      expect(prisma.blockedDate.deleteMany).toHaveBeenCalledWith({
        where: { workspaceId: 'ws-1', date: new Date('2026-07-10T00:00:00.000Z') },
      });
    });
  });
});
