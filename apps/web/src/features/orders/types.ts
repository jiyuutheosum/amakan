import { z } from 'zod';
import {
  DOWN_PAYMENT_POLICIES,
  PH_MOBILE_REGEX,
  craftsSouvenirsFieldsSchema,
  foodBakedGoodsFieldsSchema,
  tailoringApparelFieldsSchema,
  furnitureWoodworkingFieldsSchema,
  signagePrintingFieldsSchema,
  repairContractingFieldsSchema,
  cateringEventsFieldsSchema,
  jewelryAccessoriesFieldsSchema,
  genericCategoryFieldsSchema,
  type Category,
} from '@amakan/shared-types';

const orderCoreShape = z.object({
  customerName: z.string().min(2, 'Enter the customer name.').max(100),
  customerPhone: z.string().regex(PH_MOBILE_REGEX, 'Enter a valid PH mobile number.'),
  totalPrice: z.coerce.number().positive('Enter a price greater than 0.'),
  dueDate: z.string().optional(),
  notes: z.string().max(1000).optional(),
  downPaymentPolicy: z.enum(DOWN_PAYMENT_POLICIES).optional(),
  downPaymentAmount: z.coerce.number().min(0).optional(),
  /** Only meaningful when the workspace's capacityModel is DURATION. */
  estimatedHours: z.coerce.number().min(0).optional(),
});

/** Category fields schema is picked per-workspace category — see getOrderFormSchema. */
export function getCategoryFieldsSchema(category: Category) {
  switch (category) {
    case 'CRAFTS_SOUVENIRS':
      return craftsSouvenirsFieldsSchema;
    case 'FOOD_BAKED_GOODS':
      return foodBakedGoodsFieldsSchema;
    case 'TAILORING_APPAREL':
      return tailoringApparelFieldsSchema;
    case 'FURNITURE_WOODWORKING':
      return furnitureWoodworkingFieldsSchema;
    case 'SIGNAGE_PRINTING':
      return signagePrintingFieldsSchema;
    case 'REPAIR_CONTRACTING':
      return repairContractingFieldsSchema;
    case 'CATERING_EVENTS':
      return cateringEventsFieldsSchema;
    case 'JEWELRY_ACCESSORIES':
      return jewelryAccessoriesFieldsSchema;
    default:
      return genericCategoryFieldsSchema;
  }
}

export function getOrderFormSchema(category: Category) {
  return orderCoreShape.extend({ categoryFields: getCategoryFieldsSchema(category) }).superRefine((data, ctx) => {
    if (data.downPaymentPolicy === 'REQUIRED' && (data.downPaymentAmount === undefined || data.downPaymentAmount <= 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a down payment amount.',
        path: ['downPaymentAmount'],
      });
    }
  });
}

export type OrderFormValues = z.infer<ReturnType<typeof getOrderFormSchema>>;
