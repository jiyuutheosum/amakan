import { IsString, Matches } from 'class-validator';
import { PH_MOBILE_REGEX } from '@amakan/shared-types';

export class RequestOtpDto {
  @IsString()
  @Matches(PH_MOBILE_REGEX, { message: 'Enter a valid PH mobile number.' })
  phone!: string;
}
