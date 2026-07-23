import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

describe('PaymentsController', () => {
  let controller: PaymentsController;
  let payments: jest.Mocked<Pick<PaymentsService, 'createPaymentLink'>>;

  beforeEach(() => {
    payments = { createPaymentLink: jest.fn() };
    controller = new PaymentsController(payments as unknown as PaymentsService);
  });

  it('creates a payment link scoped to the current workspace', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };
    await controller.createLink(payload, 'order-1', { type: 'DOWNPAYMENT' });
    expect(payments.createPaymentLink).toHaveBeenCalledWith('ws-1', 'order-1', { type: 'DOWNPAYMENT' });
  });
});
