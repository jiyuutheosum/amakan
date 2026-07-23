import { describe, expect, it } from 'vitest';
import { summarizeOrder } from './order-summary';

describe('summarizeOrder', () => {
  it('summarizes a crafts order with quantity', () => {
    expect(summarizeOrder('CRAFTS_SOUVENIRS', { itemType: 'resin keychain', quantity: 50 })).toBe(
      '50x resin keychain',
    );
  });

  it('summarizes a food order with size', () => {
    expect(summarizeOrder('FOOD_BAKED_GOODS', { flavor: 'Red velvet', size: '8-inch round' })).toBe(
      'Red velvet — 8-inch round',
    );
  });

  it('returns null for categories without a known summary shape', () => {
    expect(summarizeOrder('TAILORING_APPAREL', {})).toBeNull();
  });

  it('returns null when the expected field is missing', () => {
    expect(summarizeOrder('CRAFTS_SOUVENIRS', {})).toBeNull();
  });
});
