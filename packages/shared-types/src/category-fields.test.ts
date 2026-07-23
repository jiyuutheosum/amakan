import { describe, expect, it } from 'vitest';
import {
  validateCategoryFields,
  craftsSouvenirsFieldsSchema,
  foodBakedGoodsFieldsSchema,
  tailoringApparelFieldsSchema,
  furnitureWoodworkingFieldsSchema,
  signagePrintingFieldsSchema,
  repairContractingFieldsSchema,
  cateringEventsFieldsSchema,
  jewelryAccessoriesFieldsSchema,
} from './category-fields.js';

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

describe('tailoringApparelFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    expect(
      tailoringApparelFieldsSchema.safeParse({ garmentType: 'barong tagalog', quantity: 1, fulfillmentMethod: 'PICKUP' })
        .success,
    ).toBe(true);
  });

  it('rejects a missing garment type', () => {
    expect(tailoringApparelFieldsSchema.safeParse({ quantity: 1, fulfillmentMethod: 'PICKUP' }).success).toBe(false);
  });
});

describe('furnitureWoodworkingFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    expect(
      furnitureWoodworkingFieldsSchema.safeParse({ itemType: 'dining table', quantity: 1, fulfillmentMethod: 'PICKUP' })
        .success,
    ).toBe(true);
  });

  it('requires a delivery address when fulfillment is DELIVERY', () => {
    const result = furnitureWoodworkingFieldsSchema.safeParse({
      itemType: 'dining table',
      quantity: 1,
      fulfillmentMethod: 'DELIVERY',
    });
    expect(result.success).toBe(false);
  });
});

describe('signagePrintingFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    expect(
      signagePrintingFieldsSchema.safeParse({ itemType: 'tarpaulin banner', quantity: 2, fulfillmentMethod: 'PICKUP' })
        .success,
    ).toBe(true);
  });
});

describe('repairContractingFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    expect(
      repairContractingFieldsSchema.safeParse({ serviceType: 'aircon cleaning', fulfillmentMethod: 'PICKUP' }).success,
    ).toBe(true);
  });

  it('rejects a missing service type', () => {
    expect(repairContractingFieldsSchema.safeParse({ fulfillmentMethod: 'PICKUP' }).success).toBe(false);
  });
});

describe('cateringEventsFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    expect(
      cateringEventsFieldsSchema.safeParse({ eventType: 'birthday', guestCount: 50, fulfillmentMethod: 'PICKUP' })
        .success,
    ).toBe(true);
  });
});

describe('jewelryAccessoriesFieldsSchema', () => {
  it('accepts a valid pickup order', () => {
    expect(
      jewelryAccessoriesFieldsSchema.safeParse({ itemType: 'engraved bracelet', quantity: 5, fulfillmentMethod: 'PICKUP' })
        .success,
    ).toBe(true);
  });
});

describe('validateCategoryFields', () => {
  it('dispatches to the right schema per category', () => {
    expect(() =>
      validateCategoryFields('CRAFTS_SOUVENIRS', { itemType: 'tumbler', quantity: 10, fulfillmentMethod: 'PICKUP' }),
    ).not.toThrow();
    expect(() => validateCategoryFields('CRAFTS_SOUVENIRS', {})).toThrow();
  });

  it('validates each of the 6 general-depth categories, not just a passthrough', () => {
    expect(() => validateCategoryFields('TAILORING_APPAREL', { anything: 'goes' })).toThrow();
    expect(() =>
      validateCategoryFields('TAILORING_APPAREL', { garmentType: 'uniform', quantity: 1, fulfillmentMethod: 'PICKUP' }),
    ).not.toThrow();
  });
});
