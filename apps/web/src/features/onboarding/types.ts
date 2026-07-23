import { z } from 'zod';
import { CATEGORIES } from '@amakan/shared-types';

export const ownerOnboardingSchema = z.object({
  ownerName: z.string().min(2, 'Enter your name.').max(100),
  name: z.string().min(2, 'Enter your business name.').max(100),
  primaryCategory: z.enum(CATEGORIES, { errorMap: () => ({ message: 'Pick a category.' }) }),
});
export type OwnerOnboardingValues = z.infer<typeof ownerOnboardingSchema>;

export const staffOnboardingSchema = z.object({
  staffName: z.string().min(2, 'Enter your name.').max(100),
  inviteCode: z
    .string()
    .min(6, 'Invite codes are 6-12 characters.')
    .max(12, 'Invite codes are 6-12 characters.'),
});
export type StaffOnboardingValues = z.infer<typeof staffOnboardingSchema>;
