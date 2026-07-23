import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthTokenPayload } from '@amakan/shared-types';

/** Blocks routes for a user who hasn't completed onboarding (no workspace on their token yet). */
@Injectable()
export class WorkspaceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const payload: AuthTokenPayload | undefined = request.user;
    if (!payload?.workspaceId) {
      throw new ForbiddenException('Finish setting up your workspace first.');
    }
    return true;
  }
}
