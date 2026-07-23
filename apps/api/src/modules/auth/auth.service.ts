import { BadRequestException, HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomInt, randomUUID } from 'node:crypto';
import { normalizePhPhone } from '@amakan/shared-types';
import type {
  AuthSession,
  AuthTokenPayload,
  AuthUser,
  AuthWorkspace,
  CapacityModel,
  Category,
  WorkspaceRole,
} from '@amakan/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { SemaphoreService } from './otp/semaphore.service';

const OTP_TTL_SECONDS = 5 * 60;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwt: JwtService,
    private readonly semaphore: SemaphoreService,
  ) {}

  private assertValidPhone(phone: string): string {
    const normalized = normalizePhPhone(phone);
    if (!normalized) {
      throw new BadRequestException('Enter a valid PH mobile number.');
    }
    return normalized;
  }

  async requestOtp(rawPhone: string): Promise<{ cooldownSeconds: number }> {
    const phone = this.assertValidPhone(rawPhone);

    const onCooldown = await this.redis.get(this.cooldownKey(phone));
    if (onCooldown) {
      throw new HttpException('Please wait before requesting another code.', HttpStatus.TOO_MANY_REQUESTS);
    }

    const code = randomInt(100000, 1000000).toString();
    await this.redis.set(this.codeKey(phone), hashCode(code), OTP_TTL_SECONDS);
    await this.redis.del(this.attemptsKey(phone));
    await this.redis.set(this.cooldownKey(phone), '1', OTP_RESEND_COOLDOWN_SECONDS);

    await this.semaphore.sendOtp(phone, code);

    return { cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS };
  }

  async verifyOtp(rawPhone: string, code: string): Promise<AuthSession> {
    const phone = this.assertValidPhone(rawPhone);

    const storedHash = await this.redis.get(this.codeKey(phone));
    if (!storedHash) {
      throw new BadRequestException('Code expired or was never requested. Request a new one.');
    }

    const attempts = Number((await this.redis.get(this.attemptsKey(phone))) ?? '0');
    if (attempts >= OTP_MAX_ATTEMPTS) {
      throw new HttpException('Too many attempts. Request a new code.', HttpStatus.TOO_MANY_REQUESTS);
    }

    if (hashCode(code) !== storedHash) {
      await this.redis.set(this.attemptsKey(phone), String(attempts + 1), OTP_TTL_SECONDS);
      throw new UnauthorizedException('Incorrect code.');
    }

    await this.redis.del(this.codeKey(phone));
    await this.redis.del(this.attemptsKey(phone));

    const user = await this.prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });

    return this.issueSession(user.id);
  }

  /** Mints a fresh JWT + Redis session for the user, invalidating any prior session. */
  async issueSession(userId: string): Promise<AuthSession> {
    const { user, membership } = await this.loadUserAndMembership(userId);

    const sid = randomUUID();
    await this.redis.set(this.sessionKey(userId), sid, SESSION_TTL_SECONDS);

    const payload: AuthTokenPayload = {
      sub: user.id,
      sid,
      workspaceId: membership?.workspaceId ?? null,
      role: (membership?.role as WorkspaceRole) ?? null,
    };
    const accessToken = this.jwt.sign(payload);

    return {
      accessToken,
      user: this.toAuthUser(user),
      workspace: membership ? this.toAuthWorkspace(membership) : null,
    };
  }

  async getCurrentSession(userId: string): Promise<{ user: AuthUser; workspace: AuthWorkspace | null }> {
    const { user, membership } = await this.loadUserAndMembership(userId);
    return {
      user: this.toAuthUser(user),
      workspace: membership ? this.toAuthWorkspace(membership) : null,
    };
  }

  async logout(userId: string): Promise<void> {
    await this.redis.del(this.sessionKey(userId));
  }

  private async loadUserAndMembership(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const membership = await this.prisma.workspaceMember.findFirst({
      where: { userId },
      include: { workspace: true },
    });
    return { user, membership };
  }

  private toAuthUser(user: { id: string; phone: string; name: string | null }): AuthUser {
    return { id: user.id, phone: user.phone, name: user.name };
  }

  private toAuthWorkspace(membership: {
    role: string;
    workspace: {
      id: string;
      name: string;
      primaryCategory: string;
      capacityModel: string;
      dailyCapacity: number | null;
      dailyCapacityHours: { toNumber(): number } | null;
    };
  }): AuthWorkspace {
    return {
      id: membership.workspace.id,
      name: membership.workspace.name,
      primaryCategory: membership.workspace.primaryCategory as Category,
      role: membership.role as WorkspaceRole,
      capacityModel: membership.workspace.capacityModel as CapacityModel,
      dailyCapacity: membership.workspace.dailyCapacity,
      dailyCapacityHours: membership.workspace.dailyCapacityHours
        ? membership.workspace.dailyCapacityHours.toNumber()
        : null,
    };
  }

  private codeKey(phone: string) {
    return `otp:code:${phone}`;
  }
  private attemptsKey(phone: string) {
    return `otp:attempts:${phone}`;
  }
  private cooldownKey(phone: string) {
    return `otp:cooldown:${phone}`;
  }
  private sessionKey(userId: string) {
    return `session:${userId}`;
  }
}
