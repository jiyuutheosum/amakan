import { IsString, Length, Matches } from 'class-validator';
import { PH_MOBILE_REGEX } from '@amakan/shared-types';

export class VerifyOtpDto {
  @IsString()
  @Matches(PH_MOBILE_REGEX, { message: 'Enter a valid PH mobile number.' })
  phone!: string;

  @IsString()
  @Length(6, 6, { message: 'Code must be 6 digits.' })
  code!: string;
}
