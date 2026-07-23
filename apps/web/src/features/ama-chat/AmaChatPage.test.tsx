import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AmaChatPage } from './AmaChatPage';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

describe('AmaChatPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('renders the nudges feed and the topic tree', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <AmaChatPage />
      </QueryClientProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Ama' })).toBeInTheDocument();
    expect(await screen.findByText(/Nothing needs your attention/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ask Ama' })).toBeInTheDocument();
  });
});
