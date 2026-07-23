import { Body, Controller, ForbiddenException, HttpCode, Param, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'node:crypto';
import { Public } from '../../common/decorators/public.decorator';
import { PaymentsService } from './payments.service';

/**
 * Maya's classic Checkout webhooks aren't signed, so the URL itself carries
 * a shared secret (rotate MAYA_WEBHOOK_SECRET if it leaks) and the handler
 * re-verifies the actual status with Maya's API rather than trusting the
 * payload — see PaymentsService.handleCheckoutNotification.
 */
@Controller('payments/webhook')
export class MayaWebhookController {
  constructor(
    private readonly payments: PaymentsService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Post(':secret')
  @HttpCode(200)
  async handle(@Param('secret') secret: string, @Body() body: Record<string, unknown>) {
    this.assertSecret(secret);

    const checkoutId = (body.checkoutId ?? body.id) as string | undefined;
    if (checkoutId) {
      await this.payments.handleCheckoutNotification(checkoutId);
    }
    return { received: true };
  }

  private assertSecret(provided: string): void {
    const expected = this.config.get<string>('MAYA_WEBHOOK_SECRET');
    if (!expected) {
      throw new ForbiddenException('Webhook not configured');
    }
    const providedBuffer = Buffer.from(provided);
    const expectedBuffer = Buffer.from(expected);
    if (providedBuffer.length !== expectedBuffer.length || !timingSafeEqual(providedBuffer, expectedBuffer)) {
      throw new ForbiddenException('Invalid webhook secret');
    }
  }
}
