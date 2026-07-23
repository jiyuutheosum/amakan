import { describe, expect, it } from 'vitest';
import { CATEGORIES, ORDER_STAGES, PRODUCTION_STATUSES, PAYMENT_STATUSES } from './enums.js';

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
});
