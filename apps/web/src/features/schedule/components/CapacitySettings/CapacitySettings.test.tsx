import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CapacitySettings } from './CapacitySettings';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../../api';

vi.mock('../../api');

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <CapacitySettings />
    </QueryClientProvider>,
  );
}

function setWorkspace(overrides: Partial<{ role: 'OWNER' | 'STAFF'; capacityModel: 'FIXED' | 'DURATION' | 'MANUAL' }>) {
  useSessionStore.setState({
    accessToken: 'token-123',
    workspace: {
      id: 'ws-1',
      name: 'Ana Crafts',
      primaryCategory: 'CRAFTS_SOUVENIRS',
      role: 'OWNER',
      capacityModel: 'MANUAL',
      dailyCapacity: null,
      dailyCapacityHours: null,
      ...overrides,
    },
  });
}

describe('CapacitySettings', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('renders nothing for staff', () => {
    setWorkspace({ role: 'STAFF' });
    const { container } = renderWithClient();
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the max-orders field only for the FIXED model', async () => {
    setWorkspace({ role: 'OWNER' });
    const user = userEvent.setup();
    renderWithClient();

    expect(screen.queryByLabelText('Max orders per day')).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Fixed orders/day' }));
    expect(screen.getByLabelText('Max orders per day')).toBeInTheDocument();
  });

  it('shows the max-hours field only for the DURATION model', async () => {
    setWorkspace({ role: 'OWNER' });
    const user = userEvent.setup();
    renderWithClient();

    await user.click(screen.getByRole('radio', { name: 'Work-hours/day' }));
    expect(screen.getByLabelText('Max work-hours per day')).toBeInTheDocument();
  });

  it('saves the chosen capacity settings and updates the session', async () => {
    vi.mocked(api.updateCapacitySettings).mockResolvedValue({
      accessToken: 'new-token',
      user: { id: 'user-1', email: 'ana@example.com', name: 'Ana' },
      workspace: {
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'FIXED',
        dailyCapacity: 5,
        dailyCapacityHours: null,
      },
    });
    setWorkspace({ role: 'OWNER' });
    const user = userEvent.setup();
    renderWithClient();

    await user.click(screen.getByRole('radio', { name: 'Fixed orders/day' }));
    await user.type(screen.getByLabelText('Max orders per day'), '5');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(api.updateCapacitySettings).toHaveBeenCalledWith('token-123', {
      capacityModel: 'FIXED',
      dailyCapacity: 5,
      dailyCapacityHours: undefined,
    });
    await vi.waitFor(() => {
      expect(useSessionStore.getState().accessToken).toBe('new-token');
    });
  });
});
