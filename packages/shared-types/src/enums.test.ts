import { describe, expect, it } from 'vitest';
import {
  CATEGORIES,
  ORDER_STAGES,
  PRODUCTION_STATUSES,
  PAYMENT_STATUSES,
  PAYMENT_TYPES,
  PAYMENT_TRANSACTION_STATUSES,
  NUDGE_TYPES,
  NUDGE_STATUSES,
  WORKSPACE_TIERS,
} from './enums.js';

describe('shared enums', () => {
  it('defines exactly 8 order categories', () => {
    expect(CATEGORIES).toHaveLength(8);
  });

  it('keeps order stage, production, and payment tracks independent', () => {
    const overlap = ORDER_STAGES.filter(
      (s) =>
        (PRODUCTION_STATUSES as readonly string[]).includes(s) ||
        (PAYMENT_STATUSES as readonly string[]).includes(s),
    );
    expect(overlap).toHaveLength(0);
  });

  it('defines the two Maya Checkout payment types', () => {
    expect(PAYMENT_TYPES).toEqual(['DOWNPAYMENT', 'BALANCE']);
  });

  it('defines the Maya Checkout attempt lifecycle', () => {
    expect(PAYMENT_TRANSACTION_STATUSES).toEqual(['PENDING', 'PAID', 'FAILED', 'CANCELLED', 'EXPIRED']);
  });

  it('defines the three nudge types Ama scans for', () => {
    expect(NUDGE_TYPES).toEqual(['DEADLINE_APPROACHING', 'OVERBOOKING_RISK', 'UNPAID_BALANCE']);
  });

  it('defines the nudge inbox lifecycle', () => {
    expect(NUDGE_STATUSES).toEqual(['UNREAD', 'READ', 'DISMISSED']);
  });

  it('defines the three workspace billing tiers', () => {
    expect(WORKSPACE_TIERS).toEqual(['TRIAL', 'FREE', 'PRO']);
  });
});
