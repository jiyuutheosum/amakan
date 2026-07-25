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

let capturedCallback: ((response: { credential: string }) => void) | undefined;

beforeEach(() => {
  vi.resetAllMocks();
  useSessionStore.getState().clearSession();
  capturedCallback = undefined;
  window.google = {
    accounts: {
      id: {
        initialize: vi.fn(({ callback }) => {
          capturedCallback = callback;
        }),
        prompt: vi.fn(),
      },
    },
  };
});

describe('LoginFlow', () => {
  it('stores the session once Google returns a credential', async () => {
    vi.mocked(api.verifyGoogleLogin).mockResolvedValue({
      accessToken: 'token-123',
      user: { id: 'user-1', email: 'ana@example.com', name: 'Ana' },
      workspace: null,
    });
    const user = userEvent.setup();
    renderWithClient();

    await user.click(await screen.findByRole('button', { name: /sign in with google/i }));
    expect(window.google?.accounts.id.prompt).toHaveBeenCalled();

    capturedCallback?.({ credential: 'google-id-token' });

    await vi.waitFor(() => {
      expect(useSessionStore.getState().accessToken).toBe('token-123');
    });
    expect(api.verifyGoogleLogin).toHaveBeenCalledWith('google-id-token');
  });
});
