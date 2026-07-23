import { IsIn, IsNumber, IsOptional, Min } from 'class-validator';
import { CAPACITY_MODELS, type CapacityModel } from '@amakan/shared-types';

export class UpdateCapacityDto {
  @IsIn(CAPACITY_MODELS)
  capacityModel!: CapacityModel;

  @IsOptional()
  @IsNumber()
  @Min(1)
  dailyCapacity?: number;

  @IsOptional()
  @IsNumber()
  @Min(0.5)
  dailyCapacityHours?: number;
}
