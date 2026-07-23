import { describe, expect, it } from 'vitest';
import { DATE_KEY_REGEX } from './dates.js';

describe('DATE_KEY_REGEX', () => {
  it('accepts a plain YYYY-MM-DD date', () => {
    expect(DATE_KEY_REGEX.test('2026-07-24')).toBe(true);
  });

  it('rejects a full ISO datetime', () => {
    expect(DATE_KEY_REGEX.test('2026-07-24T00:00:00.000Z')).toBe(false);
  });

  it('rejects malformed input', () => {
    expect(DATE_KEY_REGEX.test('07-24-2026')).toBe(false);
  });
});
