import { IsOptional, IsString, Length, Matches } from 'class-validator';
import { DATE_KEY_REGEX } from '@amakan/shared-types';

export class CreateBlockedDateDto {
  @Matches(DATE_KEY_REGEX, { message: 'Date must be YYYY-MM-DD.' })
  date!: string;

  @IsOptional()
  @IsString()
  @Length(0, 200)
  reason?: string;
}
