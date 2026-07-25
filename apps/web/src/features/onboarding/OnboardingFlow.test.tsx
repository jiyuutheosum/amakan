import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OnboardingFlow } from './OnboardingFlow';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <OnboardingFlow />
    </QueryClientProvider>,
  );
}

describe('OnboardingFlow', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.getState().clearSession();
    useSessionStore.setState({ accessToken: 'pre-onboarding-token' });
  });

  it('lets the user choose the owner path and shows the owner form', async () => {
    const user = userEvent.setup();
    renderWithClient();
    await user.click(screen.getByRole('button', { name: "I'm the owner" }));
    expect(screen.getByText('Tell us about your shop')).toBeInTheDocument();
  });

  it('lets the user choose the staff path and shows the staff form', async () => {
    const user = userEvent.setup();
    renderWithClient();
    await user.click(screen.getByRole('button', { name: 'I have an invite code' }));
    expect(screen.getByText('Join your shop')).toBeInTheDocument();
  });

  it('stores the returned session after creating a workspace', async () => {
    vi.mocked(api.createWorkspace).mockResolvedValue({
      accessToken: 'token-after-onboarding',
      user: { id: 'user-1', email: 'ana@example.com', name: 'Ana' },
      workspace: {
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      },
    });
    const user = userEvent.setup();
    renderWithClient();

    await user.click(screen.getByRole('button', { name: "I'm the owner" }));
    await user.type(screen.getByLabelText('Your name'), 'Ana');
    await user.type(screen.getByLabelText('Business name'), 'Ana Crafts');
    await user.click(screen.getByRole('radio', { name: 'Crafts & Souvenirs' }));
    await user.click(screen.getByRole('button', { name: 'Create workspace' }));

    await vi.waitFor(() => {
      expect(useSessionStore.getState().accessToken).toBe('token-after-onboarding');
    });
    expect(api.createWorkspace).toHaveBeenCalledWith('pre-onboarding-token', {
      ownerName: 'Ana',
      name: 'Ana Crafts',
      primaryCategory: 'CRAFTS_SOUVENIRS',
    });
  });
});
