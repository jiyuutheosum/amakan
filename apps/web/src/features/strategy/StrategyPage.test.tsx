import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrategyPage } from './StrategyPage';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <StrategyPage />
    </QueryClientProvider>,
  );
}

describe('StrategyPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('splits modules into "for your business" and "general" sections', async () => {
    vi.mocked(api.getStrategyModules).mockResolvedValue([
      { id: 'food-1', title: 'Confirm flavor in writing', body: 'Body text', category: 'FOOD_BAKED_GOODS' },
      { id: 'general-1', title: 'Always ask for a deposit', body: 'Body text', category: null },
    ]);
    renderWithClient();

    expect(await screen.findByText('Confirm flavor in writing')).toBeInTheDocument();
    expect(screen.getByText('For your business')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByText('Always ask for a deposit')).toBeInTheDocument();
  });

  it('omits a section header when there are no modules of that kind', async () => {
    vi.mocked(api.getStrategyModules).mockResolvedValue([
      { id: 'general-1', title: 'Always ask for a deposit', body: 'Body text', category: null },
    ]);
    renderWithClient();

    await screen.findByText('Always ask for a deposit');
    expect(screen.queryByText('For your business')).not.toBeInTheDocument();
  });
});
