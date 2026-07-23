import { ForbiddenException } from '@nestjs/common';
import { WorkspaceGuard } from './workspace.guard';

function makeContext(user: unknown) {
  return {
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as any;
}

describe('WorkspaceGuard', () => {
  it('allows a request with a workspaceId on the token', () => {
    const guard = new WorkspaceGuard();
    expect(guard.canActivate(makeContext({ workspaceId: 'ws-1' }))).toBe(true);
  });

  it('rejects a request with no workspaceId', () => {
    const guard = new WorkspaceGuard();
    expect(() => guard.canActivate(makeContext({ workspaceId: null }))).toThrow(ForbiddenException);
  });
});
