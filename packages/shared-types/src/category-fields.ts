import { z } from 'zod';
import type { Category } from './enums.js';

export const FULFILLMENT_METHODS = ['PICKUP', 'DELIVERY'] as const;
export type FulfillmentMethod = (typeof FULFILLMENT_METHODS)[number];

const fulfillmentFields = {
  fulfillmentMethod: z.enum(FULFILLMENT_METHODS),
  deliveryAddress: z.string().max(300).optional(),
  specialInstructions: z.string().max(1000).optional(),
};

function requireAddressWhenDelivery<T extends { fulfillmentMethod: FulfillmentMethod; deliveryAddress?: string }>(
  data: T,
  ctx: z.RefinementCtx,
) {
  if (data.fulfillmentMethod === 'DELIVERY' && !data.deliveryAddress?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Delivery address is required for delivery orders.',
      path: ['deliveryAddress'],
    });
  }
}

/** Full field depth for the Phase 3 beachhead category: Crafts & Souvenirs. */
export const craftsSouvenirsFieldsSchema = z
  .object({
    itemType: z.string().min(2, 'Describe the item (e.g. "resin keychain").').max(100),
    quantity: z.number().int().positive(),
    personalization: z.string().max(500).optional(),
    colorScheme: z.string().max(200).optional(),
    materialPreference: z.string().max(200).optional(),
    packagingStyle: z.string().max(200).optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type CraftsSouvenirsFields = z.infer<typeof craftsSouvenirsFieldsSchema>;

/** Full field depth for the Phase 3 beachhead category: Food & Baked Goods. */
export const foodBakedGoodsFieldsSchema = z
  .object({
    flavor: z.string().min(2, 'Enter the flavor.').max(100),
    size: z.string().min(1, 'Enter a size (e.g. "8-inch round", "serves 20 pax").').max(100),
    servings: z.number().int().positive().optional(),
    design: z.string().max(500).optional(),
    colorTheme: z.string().max(200).optional(),
    allergens: z.array(z.string()).optional(),
    addOns: z.array(z.string()).optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type FoodBakedGoodsFields = z.infer<typeof foodBakedGoodsFieldsSchema>;

/**
 * The other 6 categories don't have dedicated field schemas yet (Phase 8) —
 * accept any JSON object rather than block order creation for them.
 */
export const genericCategoryFieldsSchema = z.record(z.string(), z.unknown());

export const CATEGORY_FIELD_SCHEMAS: Record<Category, z.ZodTypeAny> = {
  CRAFTS_SOUVENIRS: craftsSouvenirsFieldsSchema,
  FOOD_BAKED_GOODS: foodBakedGoodsFieldsSchema,
  TAILORING_APPAREL: genericCategoryFieldsSchema,
  FURNITURE_WOODWORKING: genericCategoryFieldsSchema,
  SIGNAGE_PRINTING: genericCategoryFieldsSchema,
  REPAIR_CONTRACTING: genericCategoryFieldsSchema,
  CATERING_EVENTS: genericCategoryFieldsSchema,
  JEWELRY_ACCESSORIES: genericCategoryFieldsSchema,
};

/** Categories with full Phase 3 field-depth support (dedicated forms + validation). */
export const CATEGORIES_WITH_FULL_FIELDS: readonly Category[] = ['CRAFTS_SOUVENIRS', 'FOOD_BAKED_GOODS'];

export function validateCategoryFields(category: Category, raw: unknown) {
  const schema = CATEGORY_FIELD_SCHEMAS[category];
  return schema.parse(raw ?? {});
}
