import { IsString, Length } from 'class-validator';

export class JoinWorkspaceDto {
  @IsString()
  @Length(6, 12)
  inviteCode!: string;

  @IsString()
  @Length(2, 100)
  staffName!: string;
}
