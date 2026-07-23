import { IsIn } from 'class-validator';
import { PRODUCTION_STATUSES, type ProductionStatus } from '@amakan/shared-types';

export class UpdateProductionStatusDto {
  @IsIn(PRODUCTION_STATUSES)
  productionStatus!: ProductionStatus;
}
