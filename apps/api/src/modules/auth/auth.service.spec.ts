import { BadRequestException, HttpException, UnauthorizedException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { JwtService } from '@nestjs/jwt';
import { SemaphoreService } from './otp/semaphore.service';

function hashCode(code: string) {
  return createHash('sha256').update(code).digest('hex');
}

describe('AuthService', () => {
  let prisma: any;
  let redis: any;
  let jwt: any;
  let semaphore: any;
  let service: AuthService;

  beforeEach(() => {
    prisma = {
      user: { upsert: jest.fn(), findUniqueOrThrow: jest.fn() },
      workspaceMember: { findFirst: jest.fn() },
    };
    redis = {
      store: new Map<string, string>(),
      get: jest.fn((key: string) => Promise.resolve(redis.store.get(key) ?? null)),
      set: jest.fn((key: string, value: string) => {
        redis.store.set(key, value);
        return Promise.resolve('OK');
      }),
      del: jest.fn((key: string) => {
        redis.store.delete(key);
        return Promise.resolve(1);
      }),
    };
    jwt = { sign: jest.fn().mockReturnValue('signed.jwt.token') };
    semaphore = { sendOtp: jest.fn().mockResolvedValue(undefined) };

    service = new AuthService(
      prisma as PrismaService,
      redis as RedisService,
      jwt as JwtService,
      semaphore as SemaphoreService,
    );
  });

  describe('requestOtp', () => {
    it('rejects an invalid phone', async () => {
      await expect(service.requestOtp('not-a-phone')).rejects.toThrow(BadRequestException);
      expect(semaphore.sendOtp).not.toHaveBeenCalled();
    });

    it('normalizes the phone, stores a hashed code, and sends via Semaphore', async () => {
      const result = await service.requestOtp('09171234567');
      expect(result).toEqual({ cooldownSeconds: 60 });
      expect(semaphore.sendOtp).toHaveBeenCalledWith('+639171234567', expect.stringMatching(/^\d{6}$/));
      expect(redis.store.get('otp:code:+639171234567')).toBeDefined();
      expect(redis.store.get('otp:cooldown:+639171234567')).toBe('1');
    });

    it('throws 429 while on cooldown', async () => {
      redis.store.set('otp:cooldown:+639171234567', '1');
      await expect(service.requestOtp('09171234567')).rejects.toThrow(HttpException);
    });
  });

  describe('verifyOtp', () => {
    const phone = '+639171234567';

    it('throws if no code was requested', async () => {
      await expect(service.verifyOtp('09171234567', '123456')).rejects.toThrow(BadRequestException);
    });

    it('increments attempts and throws Unauthorized on wrong code', async () => {
      redis.store.set(`otp:code:${phone}`, hashCode('111111'));
      await expect(service.verifyOtp('09171234567', '999999')).rejects.toThrow(UnauthorizedException);
      expect(redis.store.get(`otp:attempts:${phone}`)).toBe('1');
    });

    it('throws 429 after too many failed attempts', async () => {
      redis.store.set(`otp:code:${phone}`, hashCode('111111'));
      redis.store.set(`otp:attempts:${phone}`, '5');
      await expect(service.verifyOtp('09171234567', '999999')).rejects.toThrow(HttpException);
    });

    it('creates/finds the user and issues a session on correct code', async () => {
      redis.store.set(`otp:code:${phone}`, hashCode('111111'));
      prisma.user.upsert.mockResolvedValue({ id: 'user-1', phone, name: null });
      prisma.user.findUniqueOrThrow.mockResolvedValue({ id: 'user-1', phone, name: null });
      prisma.workspaceMember.findFirst.mockResolvedValue(null);

      const session = await service.verifyOtp('09171234567', '111111');

      expect(prisma.user.upsert).toHaveBeenCalledWith({
        where: { phone },
        update: {},
        create: { phone },
      });
      expect(session.accessToken).toBe('signed.jwt.token');
      expect(session.user).toEqual({ id: 'user-1', phone, name: null });
      expect(session.workspace).toBeNull();
      expect(redis.store.has(`otp:code:${phone}`)).toBe(false);
      expect(redis.store.get('session:user-1')).toBeDefined();
    });
  });

  describe('issueSession', () => {
    it('includes workspace info when a membership exists', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({ id: 'user-1', phone: '+639171234567', name: 'Ana' });
      prisma.workspaceMember.findFirst.mockResolvedValue({
        workspaceId: 'ws-1',
        role: 'OWNER',
        workspace: {
          id: 'ws-1',
          name: 'Ana Crafts',
          primaryCategory: 'CRAFTS_SOUVENIRS',
          capacityModel: 'MANUAL',
          dailyCapacity: null,
          dailyCapacityHours: null,
        },
      });

      const session = await service.issueSession('user-1');

      expect(session.workspace).toEqual({
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      });
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 'user-1', workspaceId: 'ws-1', role: 'OWNER' }),
      );
    });
  });

  describe('logout', () => {
    it('deletes the Redis session key', async () => {
      redis.store.set('session:user-1', 'some-sid');
      await service.logout('user-1');
      expect(redis.store.has('session:user-1')).toBe(false);
    });
  });
});
