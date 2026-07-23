import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginFlow } from './LoginFlow';
import { useSessionStore } from './store';
import * as api from './api';

vi.mock('./api');

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <LoginFlow />
    </QueryClientProvider>,
  );
}

describe('LoginFlow', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.getState().clearSession();
  });

  it('moves to the OTP step after a successful phone submit', async () => {
    vi.mocked(api.requestOtp).mockResolvedValue({ cooldownSeconds: 60 });
    const user = userEvent.setup();
    renderWithClient();

    await user.type(screen.getByLabelText('Mobile number'), '09171234567');
    await user.click(screen.getByRole('button', { name: 'Send code' }));

    expect(await screen.findByLabelText('Verification code')).toBeInTheDocument();
    expect(api.requestOtp).toHaveBeenCalledWith('09171234567');
  });

  it('stores the session after a successful OTP verify', async () => {
    vi.mocked(api.requestOtp).mockResolvedValue({ cooldownSeconds: 60 });
    vi.mocked(api.verifyOtp).mockResolvedValue({
      accessToken: 'token-123',
      user: { id: 'user-1', phone: '+639171234567', name: null },
      workspace: null,
    });
    const user = userEvent.setup();
    renderWithClient();

    await user.type(screen.getByLabelText('Mobile number'), '09171234567');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await user.type(await screen.findByLabelText('Verification code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    await vi.waitFor(() => {
      expect(useSessionStore.getState().accessToken).toBe('token-123');
    });
  });
});
