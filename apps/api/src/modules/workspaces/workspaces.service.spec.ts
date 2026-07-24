import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { WorkspacesService } from './workspaces.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';
import { BillingService } from '../billing/billing.service';

function uniqueConstraintError() {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: '5.21.1',
  });
}

describe('WorkspacesService', () => {
  let prisma: any;
  let authService: any;
  let billingService: any;
  let service: WorkspacesService;

  beforeEach(() => {
    prisma = {
      $transaction: jest.fn().mockResolvedValue([]),
      user: { update: jest.fn() },
      workspace: { create: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
      workspaceMember: { findFirst: jest.fn(), create: jest.fn() },
    };
    authService = { issueSession: jest.fn().mockResolvedValue({ accessToken: 't', user: {}, workspace: {} }) };
    billingService = { assertSeatAvailable: jest.fn().mockResolvedValue(undefined) };
    service = new WorkspacesService(prisma as PrismaService, authService as AuthService, billingService as BillingService);
  });

  describe('createWorkspace', () => {
    const dto = { name: 'Ana Crafts', primaryCategory: 'CRAFTS_SOUVENIRS' as const, ownerName: 'Ana' };

    it('rejects if the user already has a membership', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue({ id: 'm1' });
      await expect(service.createWorkspace('user-1', dto)).rejects.toThrow(ConflictException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('creates the workspace and issues a fresh session', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue(null);
      const session = await service.createWorkspace('user-1', dto);
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(authService.issueSession).toHaveBeenCalledWith('user-1');
      expect(session.accessToken).toBe('t');
    });

    it('grants a 14-day trial starting now', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue(null);
      const before = Date.now();
      await service.createWorkspace('user-1', dto);
      const createArgs = prisma.workspace.create.mock.calls[0][0];
      const trialEndsAt = createArgs.data.trialEndsAt as Date;
      const expectedMs = 14 * 24 * 60 * 60 * 1000;
      expect(trialEndsAt.getTime()).toBeGreaterThanOrEqual(before + expectedMs - 1000);
      expect(trialEndsAt.getTime()).toBeLessThanOrEqual(Date.now() + expectedMs + 1000);
    });

    it('retries invite code generation on a unique constraint collision', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue(null);
      prisma.$transaction.mockRejectedValueOnce(uniqueConstraintError()).mockResolvedValueOnce([]);
      await service.createWorkspace('user-1', dto);
      expect(prisma.$transaction).toHaveBeenCalledTimes(2);
    });
  });

  describe('joinWorkspace', () => {
    const dto = { inviteCode: 'ABCD1234', staffName: 'Ben' };

    it('rejects if the user already has a membership', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue({ id: 'm1' });
      await expect(service.joinWorkspace('user-2', dto)).rejects.toThrow(ConflictException);
    });

    it('rejects an invalid invite code', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue(null);
      prisma.workspace.findUnique.mockResolvedValue(null);
      await expect(service.joinWorkspace('user-2', dto)).rejects.toThrow(NotFoundException);
    });

    it('joins the workspace and issues a fresh session', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue(null);
      prisma.workspace.findUnique.mockResolvedValue({ id: 'ws-1', staffInviteCode: 'ABCD1234' });
      const session = await service.joinWorkspace('user-2', dto);
      expect(billingService.assertSeatAvailable).toHaveBeenCalledWith('ws-1');
      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(authService.issueSession).toHaveBeenCalledWith('user-2');
      expect(session.accessToken).toBe('t');
    });

    it('rejects joining once the workspace is at its seat limit', async () => {
      prisma.workspaceMember.findFirst.mockResolvedValue(null);
      prisma.workspace.findUnique.mockResolvedValue({ id: 'ws-1', staffInviteCode: 'ABCD1234' });
      billingService.assertSeatAvailable.mockRejectedValue(new ForbiddenException('Seat limit reached'));
      await expect(service.joinWorkspace('user-2', dto)).rejects.toThrow(ForbiddenException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('regenerateInviteCode', () => {
    it('rejects a non-owner', async () => {
      await expect(service.regenerateInviteCode('ws-1', 'STAFF')).rejects.toThrow(ForbiddenException);
    });

    it('rejects when there is no workspace on the token', async () => {
      await expect(service.regenerateInviteCode(null, 'OWNER')).rejects.toThrow(ForbiddenException);
    });

    it('regenerates the code for the owner', async () => {
      prisma.workspace.update.mockResolvedValue({ staffInviteCode: 'NEWCODE1' });
      const result = await service.regenerateInviteCode('ws-1', 'OWNER');
      expect(result).toEqual({ staffInviteCode: 'NEWCODE1' });
    });
  });

  describe('updateCapacitySettings', () => {
    it('rejects a non-owner', async () => {
      await expect(
        service.updateCapacitySettings('user-1', 'ws-1', 'STAFF', { capacityModel: 'MANUAL' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('rejects when there is no workspace on the token', async () => {
      await expect(
        service.updateCapacitySettings('user-1', null, 'OWNER', { capacityModel: 'MANUAL' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('requires dailyCapacity for the FIXED model', async () => {
      await expect(
        service.updateCapacitySettings('user-1', 'ws-1', 'OWNER', { capacityModel: 'FIXED' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('requires dailyCapacityHours for the DURATION model', async () => {
      await expect(
        service.updateCapacitySettings('user-1', 'ws-1', 'OWNER', { capacityModel: 'DURATION' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('clears the unused capacity number when switching models, and reissues the session', async () => {
      const session = await service.updateCapacitySettings('user-1', 'ws-1', 'OWNER', {
        capacityModel: 'FIXED',
        dailyCapacity: 5,
      });
      expect(prisma.workspace.update).toHaveBeenCalledWith({
        where: { id: 'ws-1' },
        data: { capacityModel: 'FIXED', dailyCapacity: 5, dailyCapacityHours: null },
      });
      expect(authService.issueSession).toHaveBeenCalledWith('user-1');
      expect(session.accessToken).toBe('t');
    });

    it('allows the MANUAL model with no numbers at all', async () => {
      await service.updateCapacitySettings('user-1', 'ws-1', 'OWNER', { capacityModel: 'MANUAL' });
      expect(prisma.workspace.update).toHaveBeenCalledWith({
        where: { id: 'ws-1' },
        data: { capacityModel: 'MANUAL', dailyCapacity: null, dailyCapacityHours: null },
      });
    });
  });
});
