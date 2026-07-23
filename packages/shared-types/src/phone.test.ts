import { describe, expect, it } from 'vitest';
import { normalizePhPhone } from './phone.js';

describe('normalizePhPhone', () => {
  it('normalizes 09XXXXXXXXX format', () => {
    expect(normalizePhPhone('09171234567')).toBe('+639171234567');
  });

  it('normalizes 639XXXXXXXXX format', () => {
    expect(normalizePhPhone('639171234567')).toBe('+639171234567');
  });

  it('normalizes +639XXXXXXXXX format unchanged in effect', () => {
    expect(normalizePhPhone('+639171234567')).toBe('+639171234567');
  });

  it('strips spaces and dashes', () => {
    expect(normalizePhPhone('0917-123-4567')).toBe('+639171234567');
  });

  it('rejects non-PH-mobile input', () => {
    expect(normalizePhPhone('12345')).toBeNull();
    expect(normalizePhPhone('08171234567')).toBeNull();
    expect(normalizePhPhone('not-a-phone')).toBeNull();
  });
});
