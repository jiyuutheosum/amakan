import { HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RateLimitGuard } from './rate-limit.guard';
import { RedisService } from '../redis/redis.service';

function makeContext(body: Record<string, unknown> = {}) {
  return {
    switchToHttp: () => ({ getRequest: () => ({ body, ip: '127.0.0.1' }) }),
    getHandler: () => jest.fn(),
    getClass: () => jest.fn(),
  } as any;
}

describe('RateLimitGuard', () => {
  let redis: jest.Mocked<Pick<RedisService, 'incr' | 'expire'>>;
  let reflector: Reflector;

  beforeEach(() => {
    redis = { incr: jest.fn(), expire: jest.fn() };
    reflector = new Reflector();
  });

  it('allows the request when no rate limit metadata is set', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue(undefined);
    const guard = new RateLimitGuard(reflector, redis as unknown as RedisService);
    await expect(guard.canActivate(makeContext())).resolves.toBe(true);
    expect(redis.incr).not.toHaveBeenCalled();
  });

  it('sets expiry on the first request in a window', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue({ limit: 3, windowSeconds: 600, keyPrefix: 'otp-request' });
    redis.incr.mockResolvedValue(1);
    const guard = new RateLimitGuard(reflector, redis as unknown as RedisService);
    await guard.canActivate(makeContext({ phone: '+639171234567' }));
    expect(redis.expire).toHaveBeenCalledWith('ratelimit:otp-request:+639171234567', 600);
  });

  it('throws 429 once the limit is exceeded', async () => {
    jest.spyOn(reflector, 'get').mockReturnValue({ limit: 3, windowSeconds: 600, keyPrefix: 'otp-request' });
    redis.incr.mockResolvedValue(4);
    const guard = new RateLimitGuard(reflector, redis as unknown as RedisService);
    await expect(guard.canActivate(makeContext({ phone: '+639171234567' }))).rejects.toThrow(HttpException);
  });
});
