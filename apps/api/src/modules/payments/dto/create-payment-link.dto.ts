import { IsIn } from 'class-validator';
import { PAYMENT_TYPES, type PaymentType } from '@amakan/shared-types';

export class CreatePaymentLinkDto {
  @IsIn(PAYMENT_TYPES)
  type!: PaymentType;
}
