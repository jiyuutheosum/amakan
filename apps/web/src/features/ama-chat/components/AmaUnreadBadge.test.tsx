import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AmaUnreadBadge } from './AmaUnreadBadge';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../api';
import type { NudgeRecord } from '../api';

vi.mock('../api');

function nudge(status: NudgeRecord['status']): NudgeRecord {
  return {
    id: `nudge-${status}`,
    type: 'DEADLINE_APPROACHING',
    status,
    message: 'msg',
    orderId: null,
    date: null,
    createdAt: '2026-07-24T00:00:00.000Z',
    updatedAt: '2026-07-24T00:00:00.000Z',
  };
}

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AmaUnreadBadge />
    </QueryClientProvider>,
  );
}

describe('AmaUnreadBadge', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('renders nothing when there are no unread nudges', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([nudge('READ')]);
    const { container } = renderWithClient();
    await vi.waitFor(() => expect(api.listNudges).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the unread count', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([nudge('UNREAD'), nudge('UNREAD'), nudge('READ')]);
    renderWithClient();
    expect(await screen.findByText('2')).toBeInTheDocument();
  });
});
