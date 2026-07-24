import { Controller, Get, UseGuards } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { BillingService } from './billing.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';

@Controller('billing')
@UseGuards(WorkspaceGuard)
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get()
  getSummary(@CurrentUser() payload: AuthTokenPayload) {
    return this.billing.getBillingSummary(payload.workspaceId as string);
  }
}
