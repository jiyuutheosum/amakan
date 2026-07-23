import { Matches } from 'class-validator';
import { DATE_KEY_REGEX } from '@amakan/shared-types';

export class DayQueryDto {
  @Matches(DATE_KEY_REGEX, { message: 'Date must be YYYY-MM-DD.' })
  date!: string;
}
