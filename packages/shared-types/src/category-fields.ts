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

/** General field depth for the Phase 8 categories — lighter than the two beachhead schemas above. */
export const tailoringApparelFieldsSchema = z
  .object({
    garmentType: z.string().min(2, 'Describe the garment (e.g. "barong tagalog").').max(100),
    quantity: z.number().int().positive(),
    measurements: z.string().max(1000).optional(),
    fabricPreference: z.string().max(200).optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type TailoringApparelFields = z.infer<typeof tailoringApparelFieldsSchema>;

export const furnitureWoodworkingFieldsSchema = z
  .object({
    itemType: z.string().min(2, 'Describe the item (e.g. "dining table").').max(100),
    dimensions: z.string().max(200).optional(),
    materialPreference: z.string().max(200).optional(),
    quantity: z.number().int().positive(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type FurnitureWoodworkingFields = z.infer<typeof furnitureWoodworkingFieldsSchema>;

export const signagePrintingFieldsSchema = z
  .object({
    itemType: z.string().min(2, 'Describe the item (e.g. "tarpaulin banner").').max(100),
    dimensions: z.string().max(200).optional(),
    quantity: z.number().int().positive(),
    designProvided: z.boolean().optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type SignagePrintingFields = z.infer<typeof signagePrintingFieldsSchema>;

export const repairContractingFieldsSchema = z
  .object({
    serviceType: z.string().min(2, 'Describe the service (e.g. "aircon cleaning").').max(100),
    itemOrLocation: z.string().max(200).optional(),
    issueDescription: z.string().max(1000).optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type RepairContractingFields = z.infer<typeof repairContractingFieldsSchema>;

export const cateringEventsFieldsSchema = z
  .object({
    eventType: z.string().min(2, 'Describe the event (e.g. "birthday", "wedding reception").').max(100),
    guestCount: z.number().int().positive().optional(),
    menuNotes: z.string().max(1000).optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type CateringEventsFields = z.infer<typeof cateringEventsFieldsSchema>;

export const jewelryAccessoriesFieldsSchema = z
  .object({
    itemType: z.string().min(2, 'Describe the item (e.g. "engraved bracelet").').max(100),
    quantity: z.number().int().positive(),
    personalization: z.string().max(500).optional(),
    materialPreference: z.string().max(200).optional(),
    ...fulfillmentFields,
  })
  .superRefine(requireAddressWhenDelivery);
export type JewelryAccessoriesFields = z.infer<typeof jewelryAccessoriesFieldsSchema>;

/** Fallback only — every category has a dedicated schema above as of Phase 8. */
export const genericCategoryFieldsSchema = z.record(z.string(), z.unknown());

export const CATEGORY_FIELD_SCHEMAS: Record<Category, z.ZodTypeAny> = {
  CRAFTS_SOUVENIRS: craftsSouvenirsFieldsSchema,
  FOOD_BAKED_GOODS: foodBakedGoodsFieldsSchema,
  TAILORING_APPAREL: tailoringApparelFieldsSchema,
  FURNITURE_WOODWORKING: furnitureWoodworkingFieldsSchema,
  SIGNAGE_PRINTING: signagePrintingFieldsSchema,
  REPAIR_CONTRACTING: repairContractingFieldsSchema,
  CATERING_EVENTS: cateringEventsFieldsSchema,
  JEWELRY_ACCESSORIES: jewelryAccessoriesFieldsSchema,
};

/** Categories with full (Phase 3 beachhead) field depth vs. general (Phase 8) depth. */
export const CATEGORIES_WITH_FULL_FIELDS: readonly Category[] = ['CRAFTS_SOUVENIRS', 'FOOD_BAKED_GOODS'];

export function validateCategoryFields(category: Category, raw: unknown) {
  const schema = CATEGORY_FIELD_SCHEMAS[category];
  return schema.parse(raw ?? {});
}
