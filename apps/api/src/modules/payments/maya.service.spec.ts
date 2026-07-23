import { ConfigService } from '@nestjs/config';
import { InternalServerErrorException } from '@nestjs/common';
import { MayaService } from './maya.service';

describe('MayaService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  function configWith(values: Record<string, string>) {
    return { get: jest.fn((key: string, fallback?: string) => values[key] ?? fallback) } as unknown as ConfigService;
  }

  describe('createCheckout', () => {
    it('throws if no public key is configured', async () => {
      const service = new MayaService(configWith({}));
      await expect(
        service.createCheckout({ referenceNumber: 'r1', orderId: 'order-1', amount: 100, description: 'Down payment' }),
      ).rejects.toThrow(InternalServerErrorException);
    });

    it('posts a checkout session and returns the checkout id + redirect url', async () => {
      const fetchMock = jest
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ checkoutId: 'chk_1', redirectUrl: 'https://pay.maya.ph/chk_1' }) });
      global.fetch = fetchMock as unknown as typeof fetch;

      const service = new MayaService(configWith({ MAYA_PUBLIC_KEY: 'pk_test', FRONTEND_URL: 'https://amakan.app' }));
      const result = await service.createCheckout({
        referenceNumber: 'r1',
        orderId: 'order-1',
        amount: 250,
        description: 'Down payment',
      });

      expect(result).toEqual({ checkoutId: 'chk_1', redirectUrl: 'https://pay.maya.ph/chk_1' });
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toBe('https://pg-sandbox.paymaya.com/checkout/v1/checkouts');
      expect(options.headers.Authorization).toBe(`Basic ${Buffer.from('pk_test:').toString('base64')}`);
      const body = JSON.parse(options.body);
      expect(body.totalAmount).toEqual({ value: 250, currency: 'PHP' });
      expect(body.redirectUrl.success).toBe('https://amakan.app/orders/order-1?payment=success');
    });

    it('throws when Maya responds with a non-ok status', async () => {
      global.fetch = jest.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
      const service = new MayaService(configWith({ MAYA_PUBLIC_KEY: 'pk_test' }));
      await expect(
        service.createCheckout({ referenceNumber: 'r1', orderId: 'order-1', amount: 100, description: 'x' }),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('getCheckoutStatus', () => {
    it('throws if no secret key is configured', async () => {
      const service = new MayaService(configWith({}));
      await expect(service.getCheckoutStatus('chk_1')).rejects.toThrow(InternalServerErrorException);
    });

    it('returns the verified status using the secret key', async () => {
      const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 'PAYMENT_SUCCESS' }) });
      global.fetch = fetchMock as unknown as typeof fetch;

      const service = new MayaService(configWith({ MAYA_SECRET_KEY: 'sk_test' }));
      const status = await service.getCheckoutStatus('chk_1');

      expect(status).toBe('PAYMENT_SUCCESS');
      const [url, options] = fetchMock.mock.calls[0];
      expect(url).toBe('https://pg-sandbox.paymaya.com/checkout/v1/checkouts/chk_1');
      expect(options.headers.Authorization).toBe(`Basic ${Buffer.from('sk_test:').toString('base64')}`);
    });
  });
});
