import { Injectable, NotFoundException } from '@nestjs/common';
import type { NudgeStatus, NudgeType } from '@amakan/shared-types';
import { PrismaService } from '../../../prisma/prisma.service';
import { ScheduleService, parseDateKey, toDateKey } from '../../schedule/schedule.service';
import { PushService, type PushSubscriptionKeys } from '../push/push.service';
import { BillingService } from '../../billing/billing.service';

const DEADLINE_WARNING_DAYS = 2;
const OVERBOOKING_WINDOW_DAYS = 7;

function formatRelativeDueDate(dueDate: Date): string {
  const diffDays = Math.round((dueDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  if (diffDays <= 0) return 'today';
  if (diffDays === 1) return 'tomorrow';
  return `in ${diffDays} days`;
}

interface CreateNudgeInput {
  workspaceId: string;
  type: NudgeType;
  message: string;
  orderId?: string;
  date?: Date;
}

/**
 * Scans every workspace for three proactive conditions and creates a Nudge
 * (+ pushes it) the first time each is detected. Dedup is "does a
 * non-dismissed nudge for this same order/date/type already exist" rather
 * than a DB constraint, since the same condition should be nudge-able again
 * after the owner dismisses it and it recurs.
 */
@Injectable()
export class NudgesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly schedule: ScheduleService,
    private readonly push: PushService,
    private readonly billing: BillingService,
  ) {}

  async scanAllWorkspaces(): Promise<void> {
    const workspaces = await this.prisma.workspace.findMany({ select: { id: true } });
    for (const workspace of workspaces) {
      await this.scanWorkspace(workspace.id);
    }
  }

  async scanWorkspace(workspaceId: string): Promise<void> {
    await this.scanDeadlines(workspaceId);
    await this.scanUnpaidBalances(workspaceId);
    await this.scanOverbookingRisk(workspaceId);
  }

  listNudges(workspaceId: string) {
    return this.prisma.nudge.findMany({
      where: { workspaceId, status: { not: 'DISMISSED' } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async setStatus(workspaceId: string, nudgeId: string, status: NudgeStatus) {
    const nudge = await this.prisma.nudge.findFirst({ where: { id: nudgeId, workspaceId } });
    if (!nudge) throw new NotFoundException('Nudge not found.');
    return this.prisma.nudge.update({ where: { id: nudgeId }, data: { status } });
  }

  async registerPushSubscription(workspaceId: string, userId: string, subscription: PushSubscriptionKeys): Promise<void> {
    await this.prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      create: { workspaceId, userId, ...subscription },
      update: { workspaceId, userId, p256dh: subscription.p256dh, auth: subscription.auth },
    });
  }

  async removePushSubscription(endpoint: string): Promise<void> {
    await this.prisma.pushSubscription.deleteMany({ where: { endpoint } });
  }

  private async scanDeadlines(workspaceId: string): Promise<void> {
    const now = new Date();
    const windowEnd = new Date(now.getTime() + DEADLINE_WARNING_DAYS * 24 * 60 * 60 * 1000);

    const orders = await this.prisma.order.findMany({
      where: {
        workspaceId,
        dueDate: { gte: now, lte: windowEnd },
        stage: { notIn: ['FINISHED', 'CANCELLED'] },
      },
    });

    for (const order of orders) {
      await this.createIfNotDuplicate({
        workspaceId,
        type: 'DEADLINE_APPROACHING',
        orderId: order.id,
        message: `${order.customerName}'s order is due ${formatRelativeDueDate(order.dueDate as Date)}.`,
      });
    }
  }

  private async scanUnpaidBalances(workspaceId: string): Promise<void> {
    const orders = await this.prisma.order.findMany({
      where: {
        workspaceId,
        paymentStatus: { not: 'FULLY_PAID' },
        stage: { not: 'CANCELLED' },
        dueDate: { lt: new Date() },
      },
    });

    for (const order of orders) {
      await this.createIfNotDuplicate({
        workspaceId,
        type: 'UNPAID_BALANCE',
        orderId: order.id,
        message: `${order.customerName}'s order passed its due date with an unpaid balance.`,
      });
    }
  }

  private async scanOverbookingRisk(workspaceId: string): Promise<void> {
    const today = new Date();
    const windowEnd = new Date(today.getTime() + OVERBOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000);

    const monthKeys = new Set([
      `${today.getUTCFullYear()}-${today.getUTCMonth() + 1}`,
      `${windowEnd.getUTCFullYear()}-${windowEnd.getUTCMonth() + 1}`,
    ]);

    const todayKey = toDateKey(today);
    const windowEndKey = toDateKey(windowEnd);

    for (const key of monthKeys) {
      const [year, month] = key.split('-').map(Number) as [number, number];
      const { days } = await this.schedule.getMonth(workspaceId, { year, month });

      for (const day of days) {
        if (day.date < todayKey || day.date > windowEndKey || !day.isOverCapacity) continue;
        await this.createIfNotDuplicate({
          workspaceId,
          type: 'OVERBOOKING_RISK',
          date: parseDateKey(day.date),
          message: `${day.date} looks overbooked — ${day.orderCount} order(s) due.`,
        });
      }
    }
  }

  private async createIfNotDuplicate(input: CreateNudgeInput): Promise<void> {
    const existing = await this.prisma.nudge.findFirst({
      where: {
        workspaceId: input.workspaceId,
        type: input.type,
        status: { not: 'DISMISSED' },
        ...(input.orderId ? { orderId: input.orderId } : {}),
        ...(input.date ? { date: input.date } : {}),
      },
    });
    if (existing) return;

    const nudge = await this.prisma.nudge.create({
      data: {
        workspaceId: input.workspaceId,
        type: input.type,
        message: input.message,
        orderId: input.orderId,
        date: input.date,
      },
    });

    await this.notifyWorkspace(input.workspaceId, nudge.message);
  }

  private async notifyWorkspace(workspaceId: string, message: string): Promise<void> {
    const allowed = await this.billing.tryConsumePushSend(workspaceId);
    if (!allowed) return; // over the tier's monthly push cap — the Nudge itself still exists for in-app viewing

    const subscriptions = await this.prisma.pushSubscription.findMany({ where: { workspaceId } });
    for (const subscription of subscriptions) {
      const result = await this.push.send(subscription, { title: 'Ama', body: message });
      if (result === 'expired') {
        await this.prisma.pushSubscription.delete({ where: { id: subscription.id } }).catch(() => undefined);
      }
    }
  }
}
