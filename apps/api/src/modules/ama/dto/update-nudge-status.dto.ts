import { IsIn } from 'class-validator';
import { NUDGE_STATUSES, type NudgeStatus } from '@amakan/shared-types';

export class UpdateNudgeStatusDto {
  @IsIn(NUDGE_STATUSES)
  status!: NudgeStatus;
}
