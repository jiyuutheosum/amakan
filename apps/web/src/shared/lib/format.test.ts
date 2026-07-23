import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate } from './format';

describe('formatCurrency', () => {
  it('formats a numeric string as PHP currency', () => {
    expect(formatCurrency('1500.00')).toContain('1,500.00');
  });
});

describe('formatDate', () => {
  it('returns a fallback when there is no date', () => {
    expect(formatDate(null)).toBe('No due date');
  });

  it('formats an ISO date', () => {
    expect(formatDate('2026-08-01T00:00:00.000Z')).toContain('2026');
  });
});
