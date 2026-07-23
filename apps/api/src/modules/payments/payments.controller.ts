import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { PaymentsService } from './payments.service';
import { CreatePaymentLinkDto } from './dto/create-payment-link.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { WorkspaceGuard } from '../../common/guards/workspace.guard';

@Controller('orders/:orderId/payments')
@UseGuards(WorkspaceGuard)
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('link')
  createLink(
    @CurrentUser() payload: AuthTokenPayload,
    @Param('orderId') orderId: string,
    @Body() dto: CreatePaymentLinkDto,
  ) {
    return this.payments.createPaymentLink(payload.workspaceId as string, orderId, dto);
  }
}
