import { describe, expect, it } from 'vitest';
import { validateCategoryFields, craftsSouvenirsFieldsSchema, foodBakedGoodsFieldsSchema } from './category-fields.js';

describe('craftsSouvenirsFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    const result = craftsSouvenirsFieldsSchema.safeParse({
      itemType: 'resin keychain',
      quantity: 50,
      fulfillmentMethod: 'PICKUP',
    });
    expect(result.success).toBe(true);
  });

  it('requires a delivery address when fulfillment is DELIVERY', () => {
    const result = craftsSouvenirsFieldsSchema.safeParse({
      itemType: 'resin keychain',
      quantity: 50,
      fulfillmentMethod: 'DELIVERY',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['deliveryAddress']);
    }
  });

  it('rejects a missing item type', () => {
    const result = craftsSouvenirsFieldsSchema.safeParse({ quantity: 1, fulfillmentMethod: 'PICKUP' });
    expect(result.success).toBe(false);
  });
});

describe('foodBakedGoodsFieldsSchema', () => {
  it('accepts a valid delivery order with an address', () => {
    const result = foodBakedGoodsFieldsSchema.safeParse({
      flavor: 'Red velvet',
      size: '8-inch round',
      fulfillmentMethod: 'DELIVERY',
      deliveryAddress: '123 Mabini St, Quezon City',
    });
    expect(result.success).toBe(true);
  });

  it('rejects a missing flavor', () => {
    const result = foodBakedGoodsFieldsSchema.safeParse({ size: '8-inch round', fulfillmentMethod: 'PICKUP' });
    expect(result.success).toBe(false);
  });
});

describe('validateCategoryFields', () => {
  it('dispatches to the right schema per category', () => {
    expect(() =>
      validateCategoryFields('CRAFTS_SOUVENIRS', { itemType: 'tumbler', quantity: 10, fulfillmentMethod: 'PICKUP' }),
    ).not.toThrow();
    expect(() => validateCategoryFields('CRAFTS_SOUVENIRS', {})).toThrow();
  });

  it('accepts any object for categories without a dedicated schema yet', () => {
    expect(() => validateCategoryFields('TAILORING_APPAREL', { anything: 'goes' })).not.toThrow();
  });
});
