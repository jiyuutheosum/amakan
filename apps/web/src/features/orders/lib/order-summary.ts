import type { Category } from '@amakan/shared-types';

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' ? value : undefined;
}

/** A short line describing what the order actually is, pulled from category fields. */
export function summarizeOrder(category: Category, categoryFields: Record<string, unknown>): string | null {
  switch (category) {
    case 'CRAFTS_SOUVENIRS':
    case 'FURNITURE_WOODWORKING':
    case 'SIGNAGE_PRINTING':
    case 'JEWELRY_ACCESSORIES': {
      const itemType = asString(categoryFields.itemType);
      if (!itemType) return null;
      const quantity = asNumber(categoryFields.quantity);
      return quantity ? `${quantity}x ${itemType}` : itemType;
    }
    case 'FOOD_BAKED_GOODS': {
      const flavor = asString(categoryFields.flavor);
      if (!flavor) return null;
      const size = asString(categoryFields.size);
      return size ? `${flavor} — ${size}` : flavor;
    }
    case 'TAILORING_APPAREL': {
      const garmentType = asString(categoryFields.garmentType);
      if (!garmentType) return null;
      const quantity = asNumber(categoryFields.quantity);
      return quantity ? `${quantity}x ${garmentType}` : garmentType;
    }
    case 'REPAIR_CONTRACTING': {
      const serviceType = asString(categoryFields.serviceType);
      if (!serviceType) return null;
      const itemOrLocation = asString(categoryFields.itemOrLocation);
      return itemOrLocation ? `${serviceType} — ${itemOrLocation}` : serviceType;
    }
    case 'CATERING_EVENTS': {
      const eventType = asString(categoryFields.eventType);
      if (!eventType) return null;
      const guestCount = asNumber(categoryFields.guestCount);
      return guestCount ? `${eventType} — ${guestCount} guests` : eventType;
    }
    default:
      return null;
  }
}
