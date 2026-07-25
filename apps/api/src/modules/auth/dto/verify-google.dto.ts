import { IsString, MinLength } from 'class-validator';

export class VerifyGoogleDto {
  @IsString()
  @MinLength(1)
  idToken!: string;
}
