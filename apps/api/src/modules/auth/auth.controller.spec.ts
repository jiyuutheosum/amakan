import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let auth: jest.Mocked<Pick<AuthService, 'requestOtp' | 'verifyOtp' | 'getCurrentSession' | 'logout'>>;

  beforeEach(() => {
    auth = {
      requestOtp: jest.fn(),
      verifyOtp: jest.fn(),
      getCurrentSession: jest.fn(),
      logout: jest.fn(),
    };
    controller = new AuthController(auth as unknown as AuthService);
  });

  it('delegates OTP request to the service', async () => {
    auth.requestOtp.mockResolvedValue({ cooldownSeconds: 60 });
    const result = await controller.requestOtp({ phone: '09171234567' });
    expect(auth.requestOtp).toHaveBeenCalledWith('09171234567');
    expect(result).toEqual({ cooldownSeconds: 60 });
  });

  it('delegates OTP verify to the service', async () => {
    const session = { accessToken: 't', user: { id: '1', phone: 'p', name: null }, workspace: null };
    auth.verifyOtp.mockResolvedValue(session);
    const result = await controller.verifyOtp({ phone: '09171234567', code: '123456' });
    expect(auth.verifyOtp).toHaveBeenCalledWith('09171234567', '123456');
    expect(result).toBe(session);
  });

  it('reads current session for the authenticated user', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: null, role: null };
    auth.getCurrentSession.mockResolvedValue({ user: { id: 'user-1', phone: 'p', name: null }, workspace: null });
    await controller.me(payload);
    expect(auth.getCurrentSession).toHaveBeenCalledWith('user-1');
  });

  it('logs out the authenticated user', async () => {
    const payload = { sub: 'user-1', sid: 's', workspaceId: null, role: null };
    await controller.logout(payload);
    expect(auth.logout).toHaveBeenCalledWith('user-1');
  });
});
