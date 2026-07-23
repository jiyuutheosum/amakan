import { IsIn, IsString, Length } from 'class-validator';

const ALLOWED_CONTENT_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export class PresignPhotoDto {
  @IsIn(ALLOWED_CONTENT_TYPES)
  contentType!: (typeof ALLOWED_CONTENT_TYPES)[number];

  @IsString()
  @Length(1, 255)
  fileName!: string;
}
