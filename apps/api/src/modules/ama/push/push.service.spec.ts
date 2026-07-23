import { ConfigService } from '@nestjs/config';
import webpush from 'web-push';
import { PushService } from './push.service';

jest.mock('web-push', () => ({
  __esModule: true,
  default: { setVapidDetails: jest.fn(), sendNotification: jest.fn() },
}));

function configWith(values: Record<string, string>) {
  return { get: jest.fn((key: string, fallback?: string) => values[key] ?? fallback) } as unknown as ConfigService;
}

const subscription = { endpoint: 'https://push.example.com/abc', p256dh: 'p256dh-key', auth: 'auth-key' };

describe('PushService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('configures VAPID details when keys are present', () => {
    new PushService(configWith({ VAPID_PUBLIC_KEY: 'pub', VAPID_PRIVATE_KEY: 'priv', VAPID_CONTACT_EMAIL: 'hi@amakan.app' }));
    expect(webpush.setVapidDetails).toHaveBeenCalledWith('mailto:hi@amakan.app', 'pub', 'priv');
  });

  it('skips VAPID configuration when keys are missing', () => {
    new PushService(configWith({}));
    expect(webpush.setVapidDetails).not.toHaveBeenCalled();
  });

  it('sends a notification with the JSON-encoded payload', async () => {
    jest.mocked(webpush.sendNotification).mockResolvedValue({} as any);
    const service = new PushService(configWith({ VAPID_PUBLIC_KEY: 'pub', VAPID_PRIVATE_KEY: 'priv' }));

    const result = await service.send(subscription, { title: 'Ama', body: 'Order due tomorrow' });

    expect(result).toBe('sent');
    expect(webpush.sendNotification).toHaveBeenCalledWith(
      { endpoint: subscription.endpoint, keys: { p256dh: 'p256dh-key', auth: 'auth-key' } },
      JSON.stringify({ title: 'Ama', body: 'Order due tomorrow' }),
    );
  });

  it('reports expired on a 410 Gone instead of throwing', async () => {
    jest.mocked(webpush.sendNotification).mockRejectedValue({ statusCode: 410 });
    const service = new PushService(configWith({ VAPID_PUBLIC_KEY: 'pub', VAPID_PRIVATE_KEY: 'priv' }));

    const result = await service.send(subscription, { title: 'Ama' });
    expect(result).toBe('expired');
  });

  it('reports expired on a 404 as well', async () => {
    jest.mocked(webpush.sendNotification).mockRejectedValue({ statusCode: 404 });
    const service = new PushService(configWith({ VAPID_PUBLIC_KEY: 'pub', VAPID_PRIVATE_KEY: 'priv' }));

    expect(await service.send(subscription, { title: 'Ama' })).toBe('expired');
  });

  it('rethrows other errors', async () => {
    jest.mocked(webpush.sendNotification).mockRejectedValue({ statusCode: 500 });
    const service = new PushService(configWith({ VAPID_PUBLIC_KEY: 'pub', VAPID_PRIVATE_KEY: 'priv' }));

    await expect(service.send(subscription, { title: 'Ama' })).rejects.toEqual({ statusCode: 500 });
  });
});
