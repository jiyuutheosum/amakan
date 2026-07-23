import { IsIn, IsISO8601, IsNumber, IsObject, IsOptional, IsString, Length, Matches, Min } from 'class-validator';
import { CATEGORIES, DOWN_PAYMENT_POLICIES, PH_MOBILE_REGEX, type Category, type DownPaymentPolicy } from '@amakan/shared-types';

export class CreateOrderDto {
  @IsIn(CATEGORIES)
  category!: Category;

  @IsString()
  @Length(2, 100)
  customerName!: string;

  @IsString()
  @Matches(PH_MOBILE_REGEX, { message: 'Enter a valid PH mobile number.' })
  customerPhone!: string;

  @IsNumber()
  @Min(0)
  totalPrice!: number;

  @IsOptional()
  @IsISO8601()
  dueDate?: string;

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  notes?: string;

  @IsOptional()
  @IsIn(DOWN_PAYMENT_POLICIES)
  downPaymentPolicy?: DownPaymentPolicy;

  @IsOptional()
  @IsNumber()
  @Min(0)
  downPaymentAmount?: number;

  /** Only meaningful when the workspace's capacityModel is DURATION. */
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedHours?: number;

  @IsObject()
  categoryFields!: Record<string, unknown>;
}
