import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';

/** The verified JWT payload, attached to the request by SessionGuard. */
export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthTokenPayload => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
