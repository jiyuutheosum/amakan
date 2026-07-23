import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { SessionGuard } from './session.guard';
import { RedisService } from '../redis/redis.service';

function makeContext(headers: Record<string, string> = {}) {
  const request: any = { headers };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => jest.fn(),
    getClass: () => jest.fn(),
    request,
  };
}

describe('SessionGuard', () => {
  let jwt: jest.Mocked<Pick<JwtService, 'verify'>>;
  let redis: jest.Mocked<Pick<RedisService, 'get'>>;
  let reflector: Reflector;

  beforeEach(() => {
    jwt = { verify: jest.fn() };
    redis = { get: jest.fn() };
    reflector = new Reflector();
  });

  it('allows public routes without a token', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);
    const guard = new SessionGuard(jwt as unknown as JwtService, redis as unknown as RedisService, reflector);
    await expect(guard.canActivate(makeContext() as any)).resolves.toBe(true);
  });

  it('rejects requests with no bearer token', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    const guard = new SessionGuard(jwt as unknown as JwtService, redis as unknown as RedisService, reflector);
    await expect(guard.canActivate(makeContext() as any)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects an invalid/expired token', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    jwt.verify.mockImplementation(() => {
      throw new Error('bad token');
    });
    const guard = new SessionGuard(jwt as unknown as JwtService, redis as unknown as RedisService, reflector);
    const ctx = makeContext({ authorization: 'Bearer bad' });
    await expect(guard.canActivate(ctx as any)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects a token whose sid no longer matches Redis (superseded session)', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    jwt.verify.mockReturnValue({ sub: 'user-1', sid: 'old-sid', workspaceId: null, role: null });
    redis.get.mockResolvedValue('new-sid');
    const guard = new SessionGuard(jwt as unknown as JwtService, redis as unknown as RedisService, reflector);
    const ctx = makeContext({ authorization: 'Bearer token' });
    await expect(guard.canActivate(ctx as any)).rejects.toThrow(UnauthorizedException);
  });

  it('accepts a valid token with a matching current session and attaches the payload', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
    const payload = { sub: 'user-1', sid: 'current-sid', workspaceId: 'ws-1', role: 'OWNER' };
    jwt.verify.mockReturnValue(payload);
    redis.get.mockResolvedValue('current-sid');
    const guard = new SessionGuard(jwt as unknown as JwtService, redis as unknown as RedisService, reflector);
    const ctx = makeContext({ authorization: 'Bearer token' });
    await expect(guard.canActivate(ctx as any)).resolves.toBe(true);
    expect(ctx.request.user).toEqual(payload);
  });
});
