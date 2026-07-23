import { IsIn } from 'class-validator';
import { ORDER_STAGES, type OrderStage } from '@amakan/shared-types';

export class UpdateStageDto {
  @IsIn(ORDER_STAGES)
  stage!: OrderStage;
}
