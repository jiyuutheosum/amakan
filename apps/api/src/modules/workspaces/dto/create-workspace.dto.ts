import { IsIn, IsString, Length } from 'class-validator';
import { CATEGORIES, type Category } from '@amakan/shared-types';

export class CreateWorkspaceDto {
  @IsString()
  @Length(2, 100)
  name!: string;

  @IsIn(CATEGORIES)
  primaryCategory!: Category;

  @IsString()
  @Length(2, 100)
  ownerName!: string;
}
