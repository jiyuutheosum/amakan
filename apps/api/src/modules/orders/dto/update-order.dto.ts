import { IsIn, IsISO8601, IsNumber, IsObject, IsOptional, IsString, Length, Matches, Min } from 'class-validator';
import { CATEGORIES, PH_MOBILE_REGEX, type Category } from '@amakan/shared-types';

export class UpdateOrderDto {
  @IsOptional()
  @IsIn(CATEGORIES)
  category?: Category;

  @IsOptional()
  @IsString()
  @Length(2, 100)
  customerName?: string;

  @IsOptional()
  @IsString()
  @Matches(PH_MOBILE_REGEX, { message: 'Enter a valid PH mobile number.' })
  customerPhone?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  totalPrice?: number;

  @IsOptional()
  @IsISO8601()
  dueDate?: string | null;

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  notes?: string | null;

  @IsOptional()
  @IsObject()
  categoryFields?: Record<string, unknown>;

  /** Only meaningful when the workspace's capacityModel is DURATION. */
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedHours?: number | null;
}
