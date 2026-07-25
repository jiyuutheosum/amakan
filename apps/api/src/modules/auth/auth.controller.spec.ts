import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let auth: jest.Mocked<Pick<AuthService, 'verifyGoogleToken' | 'getCurrentSession' | 'logout'>>;

  beforeEach(() => {
    auth = {
      verifyGoogleToken: jest.fn(),
      getCurrentSession: jest.fn(),
      logout: jest.fn(),
    };
    controller = new AuthController(auth as unknown as AuthService);
  });

  it('delegates Google token verification to the service', async () => {
    const session = { accessToken: 't', user: { id: '1', email: 'ana@example.com', name: null }, workspace: null };
    auth.verifyGoogleToken.mockResolvedValue(session);
    const result = await controller.verifyGoogle({ idToken: 'google-id-token' });
    expect(auth.verifyGoogleToken).toHaveBeenCalledWith('google-id-token');
    expect(result).toBe(session);
  });

  it('reads current session for the authenticated user', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: null, role: null };
    auth.getCurrentSession.mockResolvedValue({ user: { id: 'user-1', email: 'ana@example.com', name: null }, workspace: null });
    await controller.me(payload);
    expect(auth.getCurrentSession).toHaveBeenCalledWith('user-1');
  });

  it('logs out the authenticated user', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: null, role: null };
    await controller.logout(payload);
    expect(auth.logout).toHaveBeenCalledWith('user-1');
  });
});
