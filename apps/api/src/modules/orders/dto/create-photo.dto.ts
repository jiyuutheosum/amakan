import { IsOptional, IsString, Length } from 'class-validator';

export class CreatePhotoDto {
  @IsString()
  key!: string;

  @IsOptional()
  @IsString()
  @Length(0, 500)
  annotation?: string;
}
