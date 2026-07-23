import { z } from 'zod';
import { PH_MOBILE_REGEX } from '@amakan/shared-types';

export const phoneFormSchema = z.object({
  phone: z.string().regex(PH_MOBILE_REGEX, 'Enter a valid PH mobile number.'),
});
export type PhoneFormValues = z.infer<typeof phoneFormSchema>;

export const otpFormSchema = z.object({
  code: z.string().length(6, 'Enter the 6-digit code.'),
});
export type OtpFormValues = z.infer<typeof otpFormSchema>;
