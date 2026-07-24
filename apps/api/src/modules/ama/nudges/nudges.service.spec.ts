import { NotFoundException } from '@nestjs/common';
import { NudgesService } from './nudges.service';
import { PrismaService } from '../../../prisma/prisma.service';
import { ScheduleService } from '../../schedule/schedule.service';
import { PushService } from '../push/push.service';
import { BillingService } from '../../billing/billing.service';

describe('NudgesService', () => {
  let prisma: any;
  let schedule: jest.Mocked<Pick<ScheduleService, 'getMonth'>>;
  let push: jest.Mocked<Pick<PushService, 'send'>>;
  let billing: jest.Mocked<Pick<BillingService, 'tryConsumePushSend'>>;
  let service: NudgesService;

  beforeEach(() => {
    prisma = {
      workspace: { findMany: jest.fn() },
      order: { findMany: jest.fn() },
      nudge: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn(), update: jest.fn() },
      pushSubscription: { findMany: jest.fn(), upsert: jest.fn(), delete: jest.fn(), deleteMany: jest.fn() },
    };
    schedule = { getMonth: jest.fn() };
    push = { send: jest.fn() };
    billing = { tryConsumePushSend: jest.fn().mockResolvedValue(true) };
    service = new NudgesService(
      prisma as PrismaService,
      schedule as unknown as ScheduleService,
      push as unknown as PushService,
      billing as unknown as BillingService,
    );

    // Default: schedule scan finds nothing to nudge unless a test overrides it.
    schedule.getMonth.mockResolvedValue({ capacityModel: 'MANUAL', dailyCapacity: null, dailyCapacityHours: null, days: [] });
    prisma.order.findMany.mockResolvedValue([]);
    prisma.nudge.findFirst.mockResolvedValue(null);
    prisma.pushSubscription.findMany.mockResolvedValue([]);
    prisma.pushSubscription.delete.mockResolvedValue(undefined);
  });

  describe('scanWorkspace — deadlines', () => {
    it('creates a nudge for an order due within the warning window', async () => {
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      prisma.order.findMany.mockImplementation(({ where }: any) =>
        Promise.resolve(where.dueDate ? [{ id: 'order-1', customerName: 'Ben', dueDate }] : []),
      );
      prisma.nudge.create.mockResolvedValue({ id: 'nudge-1', message: "Ben's order is due tomorrow." });

      await service.scanWorkspace('ws-1');

      expect(prisma.nudge.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ workspaceId: 'ws-1', type: 'DEADLINE_APPROACHING', orderId: 'order-1' }),
        }),
      );
    });

    it('does not create a duplicate when a non-dismissed nudge already exists for that order', async () => {
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      prisma.order.findMany.mockImplementation(({ where }: any) =>
        Promise.resolve(where.dueDate && !where.paymentStatus ? [{ id: 'order-1', customerName: 'Ben', dueDate }] : []),
      );
      prisma.nudge.findFirst.mockResolvedValue({ id: 'existing-nudge' });

      await service.scanWorkspace('ws-1');

      expect(prisma.nudge.create).not.toHaveBeenCalled();
    });

    it('queries only non-finished, non-cancelled orders', async () => {
      await service.scanWorkspace('ws-1');
      const deadlineCall = prisma.order.findMany.mock.calls.find((call: any) => call[0].where.dueDate?.gte);
      expect(deadlineCall[0].where.stage).toEqual({ notIn: ['FINISHED', 'CANCELLED'] });
    });
  });

  describe('scanWorkspace — unpaid balances', () => {
    it('creates a nudge for an overdue, unpaid order', async () => {
      const dueDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
      prisma.order.findMany.mockImplementation(({ where }: any) =>
        Promise.resolve(where.paymentStatus ? [{ id: 'order-2', customerName: 'Ana', dueDate }] : []),
      );
      prisma.nudge.create.mockResolvedValue({ id: 'nudge-2', message: 'unpaid' });

      await service.scanWorkspace('ws-1');

      expect(prisma.nudge.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ type: 'UNPAID_BALANCE', orderId: 'order-2' }),
        }),
      );
    });
  });

  describe('scanWorkspace — overbooking risk', () => {
    it('creates a nudge for an over-capacity day inside the lookahead window', async () => {
      const todayKey = new Date().toISOString().slice(0, 10);
      schedule.getMonth.mockResolvedValue({
        capacityModel: 'FIXED',
        dailyCapacity: 2,
        dailyCapacityHours: null,
        days: [{ date: todayKey, orderCount: 5, totalHours: null, isBlocked: false, isOverCapacity: true, cashSummary: { totalDue: 0, totalCollected: 0, totalRemaining: 0 } }],
      });
      prisma.nudge.create.mockResolvedValue({ id: 'nudge-3', message: 'overbooked' });

      await service.scanWorkspace('ws-1');

      expect(prisma.nudge.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ type: 'OVERBOOKING_RISK' }) }),
      );
    });

    it('skips a day that is not flagged over capacity', async () => {
      const todayKey = new Date().toISOString().slice(0, 10);
      schedule.getMonth.mockResolvedValue({
        capacityModel: 'FIXED',
        dailyCapacity: 10,
        dailyCapacityHours: null,
        days: [{ date: todayKey, orderCount: 1, totalHours: null, isBlocked: false, isOverCapacity: false, cashSummary: { totalDue: 0, totalCollected: 0, totalRemaining: 0 } }],
      });

      await service.scanWorkspace('ws-1');

      expect(prisma.nudge.create).not.toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ type: 'OVERBOOKING_RISK' }) }),
      );
    });
  });

  describe('scanAllWorkspaces', () => {
    it('scans every workspace', async () => {
      prisma.workspace.findMany.mockResolvedValue([{ id: 'ws-1' }, { id: 'ws-2' }]);
      const spy = jest.spyOn(service, 'scanWorkspace').mockResolvedValue(undefined);

      await service.scanAllWorkspaces();

      expect(spy).toHaveBeenCalledWith('ws-1');
      expect(spy).toHaveBeenCalledWith('ws-2');
    });
  });

  describe('push fan-out', () => {
    it('sends to every subscription and prunes expired ones', async () => {
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      prisma.order.findMany.mockImplementation(({ where }: any) =>
        Promise.resolve(where.dueDate && !where.paymentStatus ? [{ id: 'order-1', customerName: 'Ben', dueDate }] : []),
      );
      prisma.nudge.create.mockResolvedValue({ id: 'nudge-1', message: "Ben's order is due tomorrow." });
      prisma.pushSubscription.findMany.mockResolvedValue([
        { id: 'sub-1', endpoint: 'https://a', p256dh: 'p1', auth: 'a1' },
        { id: 'sub-2', endpoint: 'https://b', p256dh: 'p2', auth: 'a2' },
      ]);
      push.send.mockResolvedValueOnce('sent').mockResolvedValueOnce('expired');

      await service.scanWorkspace('ws-1');

      expect(push.send).toHaveBeenCalledTimes(2);
      expect(prisma.pushSubscription.delete).toHaveBeenCalledWith({ where: { id: 'sub-2' } });
      expect(prisma.pushSubscription.delete).not.toHaveBeenCalledWith({ where: { id: 'sub-1' } });
    });

    it('still creates the nudge but skips delivery once the workspace is over its monthly push cap', async () => {
      const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      prisma.order.findMany.mockImplementation(({ where }: any) =>
        Promise.resolve(where.dueDate && !where.paymentStatus ? [{ id: 'order-1', customerName: 'Ben', dueDate }] : []),
      );
      prisma.nudge.create.mockResolvedValue({ id: 'nudge-1', message: "Ben's order is due tomorrow." });
      billing.tryConsumePushSend.mockResolvedValue(false);

      await service.scanWorkspace('ws-1');

      expect(prisma.nudge.create).toHaveBeenCalled();
      expect(prisma.pushSubscription.findMany).not.toHaveBeenCalled();
      expect(push.send).not.toHaveBeenCalled();
    });
  });

  describe('listNudges / setStatus', () => {
    it('lists non-dismissed nudges newest first', () => {
      service.listNudges('ws-1');
      expect(prisma.nudge.findMany).toHaveBeenCalledWith({
        where: { workspaceId: 'ws-1', status: { not: 'DISMISSED' } },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('throws when marking a nudge that does not belong to the workspace', async () => {
      prisma.nudge.findFirst.mockResolvedValue(null);
      await expect(service.setStatus('ws-1', 'nudge-1', 'READ')).rejects.toThrow(NotFoundException);
    });

    it('updates the status when the nudge belongs to the workspace', async () => {
      prisma.nudge.findFirst.mockResolvedValue({ id: 'nudge-1' });
      await service.setStatus('ws-1', 'nudge-1', 'DISMISSED');
      expect(prisma.nudge.update).toHaveBeenCalledWith({ where: { id: 'nudge-1' }, data: { status: 'DISMISSED' } });
    });
  });

  describe('push subscriptions', () => {
    it('upserts a subscription keyed by endpoint', async () => {
      await service.registerPushSubscription('ws-1', 'user-1', { endpoint: 'https://a', p256dh: 'p', auth: 'a' });
      expect(prisma.pushSubscription.upsert).toHaveBeenCalledWith({
        where: { endpoint: 'https://a' },
        create: { workspaceId: 'ws-1', userId: 'user-1', endpoint: 'https://a', p256dh: 'p', auth: 'a' },
        update: { workspaceId: 'ws-1', userId: 'user-1', p256dh: 'p', auth: 'a' },
      });
    });

    it('removes a subscription by endpoint', async () => {
      await service.removePushSubscription('https://a');
      expect(prisma.pushSubscription.deleteMany).toHaveBeenCalledWith({ where: { endpoint: 'https://a' } });
    });
  });
});
