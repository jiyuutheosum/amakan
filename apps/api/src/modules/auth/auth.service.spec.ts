import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

const verifyIdToken = jest.fn();

jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken,
  })),
}));

describe('AuthService', () => {
  let prisma: any;
  let redis: any;
  let jwt: any;
  let config: any;
  let service: AuthService;

  beforeEach(() => {
    verifyIdToken.mockReset();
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
    config = { get: jest.fn().mockReturnValue('test-client-id') };

    service = new AuthService(
      prisma as PrismaService,
      redis as RedisService,
      jwt as JwtService,
      config as ConfigService,
    );
  });

  describe('verifyGoogleToken', () => {
    it('rejects a token that fails Google verification', async () => {
      verifyIdToken.mockRejectedValue(new Error('bad token'));
      await expect(service.verifyGoogleToken('bad-token')).rejects.toThrow(UnauthorizedException);
      expect(prisma.user.upsert).not.toHaveBeenCalled();
    });

    it('rejects a token missing required claims', async () => {
      verifyIdToken.mockResolvedValue({ getPayload: () => ({ sub: 'google-1' }) });
      await expect(service.verifyGoogleToken('token')).rejects.toThrow(UnauthorizedException);
    });

    it('finds or creates the user by googleId and issues a session', async () => {
      verifyIdToken.mockResolvedValue({
        getPayload: () => ({ sub: 'google-1', email: 'ana@example.com', name: 'Ana' }),
      });
      prisma.user.upsert.mockResolvedValue({ id: 'user-1', email: 'ana@example.com', name: 'Ana' });
      prisma.user.findUniqueOrThrow.mockResolvedValue({ id: 'user-1', email: 'ana@example.com', name: 'Ana' });
      prisma.workspaceMember.findFirst.mockResolvedValue(null);

      const session = await service.verifyGoogleToken('good-token');

      expect(prisma.user.upsert).toHaveBeenCalledWith({
        where: { googleId: 'google-1' },
        update: { email: 'ana@example.com' },
        create: { googleId: 'google-1', email: 'ana@example.com', name: 'Ana' },
      });
      expect(session.accessToken).toBe('signed.jwt.token');
      expect(session.user).toEqual({ id: 'user-1', email: 'ana@example.com', name: 'Ana' });
      expect(session.workspace).toBeNull();
      expect(redis.store.get('session:user-1')).toBeDefined();
    });
  });

  describe('issueSession', () => {
    it('includes workspace info when a membership exists', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({ id: 'user-1', email: 'ana@example.com', name: 'Ana' });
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
