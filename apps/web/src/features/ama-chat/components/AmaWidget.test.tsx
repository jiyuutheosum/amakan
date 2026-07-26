import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AmaWidget } from './AmaWidget';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../api';

vi.mock('../api');

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AmaWidget />
    </QueryClientProvider>,
  );
}

describe('AmaWidget', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
    vi.mocked(api.listNudges).mockResolvedValue([]);
  });

  it('opens the Ama panel when the floating button is clicked', async () => {
    renderWithClient();
    expect(screen.queryByRole('dialog', { name: 'Ama' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open Ama' }));

    expect(await screen.findByRole('dialog', { name: 'Ama' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ama' })).toBeInTheDocument();
  });

  it('closes the panel when the close button is clicked', async () => {
    renderWithClient();
    fireEvent.click(screen.getByRole('button', { name: 'Open Ama' }));
    expect(await screen.findByRole('dialog', { name: 'Ama' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close Ama' }));

    expect(screen.queryByRole('dialog', { name: 'Ama' })).not.toBeInTheDocument();
  });
});
