import { ForbiddenException, Injectable } from '@nestjs/common';
import { TIER_LIMITS, type BillingSummary, type TierLimits, type WorkspaceTier } from '@amakan/shared-types';
import { PrismaService } from '../../prisma/prisma.service';

interface WorkspaceTierFields {
  tier: string;
  trialEndsAt: Date;
}

function startOfCurrentMonth(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  getEffectiveTier(workspace: WorkspaceTierFields): WorkspaceTier {
    if (workspace.tier === 'TRIAL' && workspace.trialEndsAt.getTime() < Date.now()) {
      return 'FREE';
    }
    return workspace.tier as WorkspaceTier;
  }

  getLimits(workspace: WorkspaceTierFields): TierLimits {
    return TIER_LIMITS[this.getEffectiveTier(workspace)];
  }

  async assertSeatAvailable(workspaceId: string): Promise<void> {
    const workspace = await this.prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });
    const limits = this.getLimits(workspace);
    const seatCount = await this.prisma.workspaceMember.count({ where: { workspaceId } });
    if (seatCount >= limits.maxSeats) {
      throw new ForbiddenException(`Seat limit reached (${limits.maxSeats}). Upgrade to add more staff.`);
    }
  }

  async assertPhotoUploadAllowed(workspaceId: string): Promise<void> {
    const workspace = await this.prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });
    const limits = this.getLimits(workspace);
    const photoCount = await this.prisma.orderPhoto.count({ where: { order: { workspaceId } } });
    if (photoCount >= limits.maxOrderPhotos) {
      throw new ForbiddenException(`Photo storage limit reached (${limits.maxOrderPhotos}). Upgrade for more space.`);
    }
  }

  /**
   * Checks the monthly push-send cap and, if there's room, atomically
   * records the send. Returns false (rather than throwing) since callers are
   * background delivery code, not an HTTP request to reject.
   */
  async tryConsumePushSend(workspaceId: string): Promise<boolean> {
    const workspace = await this.prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });
    const limits = this.getLimits(workspace);
    const now = new Date();
    const monthStart = startOfCurrentMonth(now);
    const needsReset = !workspace.pushSendCountResetAt || workspace.pushSendCountResetAt < monthStart;
    const currentCount = needsReset ? 0 : workspace.pushSendCount;

    if (currentCount >= limits.maxPushSendsPerMonth) {
      if (needsReset) {
        await this.prisma.workspace.update({
          where: { id: workspaceId },
          data: { pushSendCount: 0, pushSendCountResetAt: now },
        });
      }
      return false;
    }

    await this.prisma.workspace.update({
      where: { id: workspaceId },
      data: needsReset ? { pushSendCount: 1, pushSendCountResetAt: now } : { pushSendCount: { increment: 1 } },
    });
    return true;
  }

  async getBillingSummary(workspaceId: string): Promise<BillingSummary> {
    const workspace = await this.prisma.workspace.findUniqueOrThrow({ where: { id: workspaceId } });
    const tier = this.getEffectiveTier(workspace);
    const limits = TIER_LIMITS[tier];
    const now = new Date();
    const monthStart = startOfCurrentMonth(now);
    const pushSendsThisMonth =
      workspace.pushSendCountResetAt && workspace.pushSendCountResetAt >= monthStart ? workspace.pushSendCount : 0;

    const [seats, orderPhotos] = await Promise.all([
      this.prisma.workspaceMember.count({ where: { workspaceId } }),
      this.prisma.orderPhoto.count({ where: { order: { workspaceId } } }),
    ]);

    const isOnTrial = workspace.tier === 'TRIAL' && tier === 'TRIAL';
    const trialDaysRemaining = isOnTrial
      ? Math.max(0, Math.ceil((workspace.trialEndsAt.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))
      : null;

    return {
      tier,
      trialEndsAt: isOnTrial ? workspace.trialEndsAt.toISOString() : null,
      trialDaysRemaining,
      limits,
      usage: { seats, orderPhotos, pushSendsThisMonth },
    };
  }
}
