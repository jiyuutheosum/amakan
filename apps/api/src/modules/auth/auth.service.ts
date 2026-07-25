import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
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

const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

@Injectable()
export class AuthService {
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(this.config.get<string>('GOOGLE_CLIENT_ID'));
  }

  /** Verifies a Google ID token, then finds or creates the matching User. */
  async verifyGoogleToken(idToken: string): Promise<AuthSession> {
    const clientId = this.config.get<string>('GOOGLE_CLIENT_ID');
    let ticket;
    try {
      ticket = await this.googleClient.verifyIdToken({ idToken, audience: clientId });
    } catch {
      throw new UnauthorizedException('Invalid Google token.');
    }

    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) {
      throw new UnauthorizedException('Google token is missing required claims.');
    }

    const user = await this.prisma.user.upsert({
      where: { googleId: payload.sub },
      update: { email: payload.email },
      create: { googleId: payload.sub, email: payload.email, name: payload.name ?? null },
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

  private toAuthUser(user: { id: string; email: string; name: string | null }): AuthUser {
    return { id: user.id, email: user.email, name: user.name };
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

  private sessionKey(userId: string) {
    return `session:${userId}`;
  }
}
