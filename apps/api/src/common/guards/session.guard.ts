import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import type { AuthTokenPayload } from '@amakan/shared-types';
import { RedisService } from '../redis/redis.service';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * Verifies the JWT, then checks its `sid` against Redis's `session:<userId>`
 * key — the single-session enforcement point. A newer login overwrites that
 * key, so older tokens fail here even though they haven't expired yet.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly redis: RedisService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers?.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing bearer token');
    }

    let payload: AuthTokenPayload;
    try {
      payload = this.jwt.verify<AuthTokenPayload>(authHeader.slice('Bearer '.length));
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    const currentSid = await this.redis.get(`session:${payload.sub}`);
    if (!currentSid || currentSid !== payload.sid) {
      throw new UnauthorizedException('Session expired — logged in elsewhere');
    }

    request.user = payload;
    return true;
  }
}
