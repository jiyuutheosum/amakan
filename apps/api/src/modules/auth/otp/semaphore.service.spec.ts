import { ConfigService } from '@nestjs/config';
import { InternalServerErrorException } from '@nestjs/common';
import { SemaphoreService } from './semaphore.service';

describe('SemaphoreService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  function makeService(apiKey?: string) {
    const config = { get: jest.fn().mockReturnValue(apiKey) } as unknown as ConfigService;
    return new SemaphoreService(config);
  }

  it('throws if no API key configured', async () => {
    const service = makeService(undefined);
    await expect(service.sendOtp('+639171234567', '123456')).rejects.toThrow(InternalServerErrorException);
  });

  it('converts to local PH format and posts the code', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock as unknown as typeof fetch;

    const service = makeService('test-key');
    await service.sendOtp('+639171234567', '123456');

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.semaphore.co/api/v4/messages',
      expect.objectContaining({ method: 'POST' }),
    );
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(body.number).toBe('09171234567');
    expect(body.message).toContain('123456');
  });

  it('throws when Semaphore responds with a non-ok status', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
    const service = makeService('test-key');
    await expect(service.sendOtp('+639171234567', '123456')).rejects.toThrow(InternalServerErrorException);
  });
});
