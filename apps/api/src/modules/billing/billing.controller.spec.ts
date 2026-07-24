import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

describe('BillingController', () => {
  it('returns the billing summary for the current workspace', async () => {
    const billing = { getBillingSummary: jest.fn().mockResolvedValue({ tier: 'TRIAL' }) };
    const controller = new BillingController(billing as unknown as BillingService);
    const payload = { sub: 'user-1', sid: 's', workspaceId: 'ws-1', role: 'OWNER' as const };

    const result = await controller.getSummary(payload);

    expect(billing.getBillingSummary).toHaveBeenCalledWith('ws-1');
    expect(result).toEqual({ tier: 'TRIAL' });
  });
});
