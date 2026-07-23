import { IsIn, IsNumber, IsOptional, Min } from 'class-validator';
import {
  DOWN_PAYMENT_POLICIES,
  PAYMENT_STATUSES,
  type DownPaymentPolicy,
  type PaymentStatus,
} from '@amakan/shared-types';

export class UpdatePaymentDto {
  @IsOptional()
  @IsIn(DOWN_PAYMENT_POLICIES)
  downPaymentPolicy?: DownPaymentPolicy;

  @IsOptional()
  @IsNumber()
  @Min(0)
  downPaymentAmount?: number;

  @IsOptional()
  @IsIn(PAYMENT_STATUSES)
  paymentStatus?: PaymentStatus;
}
