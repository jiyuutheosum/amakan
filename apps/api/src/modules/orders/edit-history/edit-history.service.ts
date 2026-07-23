import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export type FieldSnapshot = Record<string, string | null>;

@Injectable()
export class EditHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Diffs two already-stringified field snapshots and writes one row per
   * changed field. Callers normalize values (Decimal -> string, Date -> ISO,
   * object -> JSON) before calling, so this stays a plain string comparison.
   */
  async logChanges(orderId: string, actorId: string, before: FieldSnapshot, after: FieldSnapshot): Promise<void> {
    const changes = Object.keys(after)
      .filter((field) => before[field] !== after[field])
      .map((field) => ({
        orderId,
        actorId,
        field,
        previousValue: before[field] ?? null,
        newValue: after[field] ?? null,
      }));

    if (changes.length === 0) return;

    await this.prisma.orderEditHistory.createMany({ data: changes });
  }
}
