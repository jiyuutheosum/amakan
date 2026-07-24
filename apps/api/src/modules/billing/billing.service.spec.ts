import { ForbiddenException } from '@nestjs/common';
import { TIER_LIMITS } from '@amakan/shared-types';
import { BillingService } from './billing.service';
import { PrismaService } from '../../prisma/prisma.service';

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

describe('BillingService', () => {
  let prisma: any;
  let service: BillingService;

  beforeEach(() => {
    prisma = {
      workspace: { findUniqueOrThrow: jest.fn(), update: jest.fn() },
      workspaceMember: { count: jest.fn() },
      orderPhoto: { count: jest.fn() },
    };
    service = new BillingService(prisma as PrismaService);
  });

  describe('getEffectiveTier', () => {
    it('reports TRIAL while the trial window is still open', () => {
      expect(service.getEffectiveTier({ tier: 'TRIAL', trialEndsAt: daysFromNow(5) })).toBe('TRIAL');
    });

    it('reports FREE once a TRIAL workspace lapses, without needing the DB row updated', () => {
      expect(service.getEffectiveTier({ tier: 'TRIAL', trialEndsAt: daysFromNow(-1) })).toBe('FREE');
    });

    it('passes through FREE and PRO unchanged', () => {
      expect(service.getEffectiveTier({ tier: 'FREE', trialEndsAt: daysFromNow(-100) })).toBe('FREE');
      expect(service.getEffectiveTier({ tier: 'PRO', trialEndsAt: daysFromNow(-100) })).toBe('PRO');
    });
  });

  describe('assertSeatAvailable', () => {
    it('allows joining under the seat cap', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({ tier: 'FREE', trialEndsAt: daysFromNow(-1) });
      prisma.workspaceMember.count.mockResolvedValue(TIER_LIMITS.FREE.maxSeats - 1);
      await expect(service.assertSeatAvailable('ws-1')).resolves.toBeUndefined();
    });

    it('rejects joining at the seat cap', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({ tier: 'FREE', trialEndsAt: daysFromNow(-1) });
      prisma.workspaceMember.count.mockResolvedValue(TIER_LIMITS.FREE.maxSeats);
      await expect(service.assertSeatAvailable('ws-1')).rejects.toThrow(ForbiddenException);
    });
  });

  describe('assertPhotoUploadAllowed', () => {
    it('rejects uploads at the photo cap', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({ tier: 'FREE', trialEndsAt: daysFromNow(-1) });
      prisma.orderPhoto.count.mockResolvedValue(TIER_LIMITS.FREE.maxOrderPhotos);
      await expect(service.assertPhotoUploadAllowed('ws-1')).rejects.toThrow(ForbiddenException);
    });

    it('allows uploads on an active trial using PRO-level limits', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({ tier: 'TRIAL', trialEndsAt: daysFromNow(5) });
      prisma.orderPhoto.count.mockResolvedValue(TIER_LIMITS.FREE.maxOrderPhotos + 1);
      await expect(service.assertPhotoUploadAllowed('ws-1')).resolves.toBeUndefined();
    });
  });

  describe('tryConsumePushSend', () => {
    it('consumes one send when under the monthly cap', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        tier: 'FREE',
        trialEndsAt: daysFromNow(-1),
        pushSendCount: 1,
        pushSendCountResetAt: new Date(),
      });
      const allowed = await service.tryConsumePushSend('ws-1');
      expect(allowed).toBe(true);
      expect(prisma.workspace.update).toHaveBeenCalledWith({
        where: { id: 'ws-1' },
        data: { pushSendCount: { increment: 1 } },
      });
    });

    it('blocks once the monthly cap is reached', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        tier: 'FREE',
        trialEndsAt: daysFromNow(-1),
        pushSendCount: TIER_LIMITS.FREE.maxPushSendsPerMonth,
        pushSendCountResetAt: new Date(),
      });
      const allowed = await service.tryConsumePushSend('ws-1');
      expect(allowed).toBe(false);
      expect(prisma.workspace.update).not.toHaveBeenCalled();
    });

    it('resets the counter for a new calendar month before checking the cap', async () => {
      const lastMonth = new Date();
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        tier: 'FREE',
        trialEndsAt: daysFromNow(-1),
        pushSendCount: TIER_LIMITS.FREE.maxPushSendsPerMonth,
        pushSendCountResetAt: lastMonth,
      });
      const allowed = await service.tryConsumePushSend('ws-1');
      expect(allowed).toBe(true);
      expect(prisma.workspace.update).toHaveBeenCalledWith({
        where: { id: 'ws-1' },
        data: { pushSendCount: 1, pushSendCountResetAt: expect.any(Date) },
      });
    });
  });

  describe('getBillingSummary', () => {
    it('reports trial days remaining while active', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        tier: 'TRIAL',
        trialEndsAt: daysFromNow(5),
        pushSendCount: 0,
        pushSendCountResetAt: null,
      });
      prisma.workspaceMember.count.mockResolvedValue(1);
      prisma.orderPhoto.count.mockResolvedValue(0);

      const summary = await service.getBillingSummary('ws-1');

      expect(summary.tier).toBe('TRIAL');
      expect(summary.trialEndsAt).not.toBeNull();
      expect(summary.trialDaysRemaining).toBeGreaterThan(0);
      expect(summary.limits).toEqual(TIER_LIMITS.TRIAL);
    });

    it('reports no trial info once lapsed into FREE', async () => {
      prisma.workspace.findUniqueOrThrow.mockResolvedValue({
        tier: 'TRIAL',
        trialEndsAt: daysFromNow(-5),
        pushSendCount: 0,
        pushSendCountResetAt: null,
      });
      prisma.workspaceMember.count.mockResolvedValue(1);
      prisma.orderPhoto.count.mockResolvedValue(0);

      const summary = await service.getBillingSummary('ws-1');

      expect(summary.tier).toBe('FREE');
      expect(summary.trialEndsAt).toBeNull();
      expect(summary.trialDaysRemaining).toBeNull();
    });
  });
});
