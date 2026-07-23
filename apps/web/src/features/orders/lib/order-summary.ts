import type { Category } from '@amakan/shared-types';

/** A short line describing what the order actually is, pulled from category fields. */
export function summarizeOrder(category: Category, categoryFields: Record<string, unknown>): string | null {
  if (category === 'CRAFTS_SOUVENIRS') {
    const itemType = categoryFields.itemType;
    const quantity = categoryFields.quantity;
    if (typeof itemType === 'string') {
      return typeof quantity === 'number' ? `${quantity}x ${itemType}` : itemType;
    }
  }
  if (category === 'FOOD_BAKED_GOODS') {
    const flavor = categoryFields.flavor;
    const size = categoryFields.size;
    if (typeof flavor === 'string') {
      return typeof size === 'string' ? `${flavor} — ${size}` : flavor;
    }
  }
  return null;
}
