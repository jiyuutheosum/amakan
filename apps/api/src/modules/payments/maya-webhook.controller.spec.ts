import { ConfigService } from '@nestjs/config';
import { ForbiddenException } from '@nestjs/common';
import { MayaWebhookController } from './maya-webhook.controller';
import { PaymentsService } from './payments.service';

describe('MayaWebhookController', () => {
  let payments: jest.Mocked<Pick<PaymentsService, 'handleCheckoutNotification'>>;
  let controller: MayaWebhookController;

  function configWith(secret?: string) {
    return { get: jest.fn().mockReturnValue(secret) } as unknown as ConfigService;
  }

  beforeEach(() => {
    payments = { handleCheckoutNotification: jest.fn() };
  });

  it('rejects a request with the wrong secret', async () => {
    controller = new MayaWebhookController(payments as unknown as PaymentsService, configWith('correct-secret'));
    await expect(controller.handle('wrong-secret', { checkoutId: 'chk_1' })).rejects.toThrow(ForbiddenException);
  });

  it('rejects any request when no webhook secret is configured', async () => {
    controller = new MayaWebhookController(payments as unknown as PaymentsService, configWith(undefined));
    await expect(controller.handle('anything', { checkoutId: 'chk_1' })).rejects.toThrow(ForbiddenException);
  });

  it('processes the notification using checkoutId when the secret matches', async () => {
    controller = new MayaWebhookController(payments as unknown as PaymentsService, configWith('correct-secret'));
    const result = await controller.handle('correct-secret', { checkoutId: 'chk_1' });
    expect(payments.handleCheckoutNotification).toHaveBeenCalledWith('chk_1');
    expect(result).toEqual({ received: true });
  });

  it('falls back to the id field when checkoutId is absent', async () => {
    controller = new MayaWebhookController(payments as unknown as PaymentsService, configWith('correct-secret'));
    await controller.handle('correct-secret', { id: 'chk_2' });
    expect(payments.handleCheckoutNotification).toHaveBeenCalledWith('chk_2');
  });

  it('acknowledges without processing when neither id field is present', async () => {
    controller = new MayaWebhookController(payments as unknown as PaymentsService, configWith('correct-secret'));
    const result = await controller.handle('correct-secret', {});
    expect(payments.handleCheckoutNotification).not.toHaveBeenCalled();
    expect(result).toEqual({ received: true });
  });
});
