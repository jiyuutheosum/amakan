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

  it('summarizes a tailoring order with quantity', () => {
    expect(summarizeOrder('TAILORING_APPAREL', { garmentType: 'barong tagalog', quantity: 2 })).toBe(
      '2x barong tagalog',
    );
  });

  it('summarizes a furniture order without a quantity', () => {
    expect(summarizeOrder('FURNITURE_WOODWORKING', { itemType: 'dining table' })).toBe('dining table');
  });

  it('summarizes a signage order with quantity', () => {
    expect(summarizeOrder('SIGNAGE_PRINTING', { itemType: 'tarpaulin banner', quantity: 5 })).toBe(
      '5x tarpaulin banner',
    );
  });

  it('summarizes a repair order with a location', () => {
    expect(summarizeOrder('REPAIR_CONTRACTING', { serviceType: 'aircon cleaning', itemOrLocation: 'living room' })).toBe(
      'aircon cleaning — living room',
    );
  });

  it('summarizes a catering order with guest count', () => {
    expect(summarizeOrder('CATERING_EVENTS', { eventType: 'birthday', guestCount: 50 })).toBe('birthday — 50 guests');
  });

  it('summarizes a jewelry order with quantity', () => {
    expect(summarizeOrder('JEWELRY_ACCESSORIES', { itemType: 'engraved bracelet', quantity: 5 })).toBe(
      '5x engraved bracelet',
    );
  });

  it('returns null when the expected field is missing', () => {
    expect(summarizeOrder('CRAFTS_SOUVENIRS', {})).toBeNull();
    expect(summarizeOrder('REPAIR_CONTRACTING', {})).toBeNull();
  });
});
