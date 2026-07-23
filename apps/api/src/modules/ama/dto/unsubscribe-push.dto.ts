import { IsUrl } from 'class-validator';

export class UnsubscribePushDto {
  @IsUrl()
  endpoint!: string;
}
