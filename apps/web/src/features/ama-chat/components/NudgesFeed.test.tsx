import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NudgesFeed } from './NudgesFeed';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../api';
import type { NudgeRecord } from '../api';

vi.mock('../api');

function nudge(overrides: Partial<NudgeRecord> = {}): NudgeRecord {
  return {
    id: 'nudge-1',
    type: 'DEADLINE_APPROACHING',
    status: 'UNREAD',
    message: "Ben's order is due tomorrow.",
    orderId: 'order-1',
    date: null,
    createdAt: '2026-07-24T00:00:00.000Z',
    updatedAt: '2026-07-24T00:00:00.000Z',
    ...overrides,
  };
}

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <NudgesFeed />
    </QueryClientProvider>,
  );
}

describe('NudgesFeed', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('shows an empty state when there are no nudges', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([]);
    renderWithClient();
    expect(await screen.findByText(/Nothing needs your attention/)).toBeInTheDocument();
  });

  it('renders each nudge with its type label', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([nudge()]);
    renderWithClient();
    expect(await screen.findByText("Ben's order is due tomorrow.")).toBeInTheDocument();
    expect(screen.getByText('Deadline')).toBeInTheDocument();
  });

  it('shows "Mark read" only for unread nudges', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([nudge({ status: 'READ' })]);
    renderWithClient();
    await screen.findByText("Ben's order is due tomorrow.");
    expect(screen.queryByRole('button', { name: 'Mark read' })).not.toBeInTheDocument();
  });

  it('marks a nudge read', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([nudge()]);
    vi.mocked(api.updateNudgeStatus).mockResolvedValue(nudge({ status: 'READ' }));
    const user = userEvent.setup();
    renderWithClient();

    await user.click(await screen.findByRole('button', { name: 'Mark read' }));
    expect(api.updateNudgeStatus).toHaveBeenCalledWith('token-123', 'nudge-1', 'READ');
  });

  it('dismisses a nudge', async () => {
    vi.mocked(api.listNudges).mockResolvedValue([nudge()]);
    vi.mocked(api.updateNudgeStatus).mockResolvedValue(nudge({ status: 'DISMISSED' }));
    const user = userEvent.setup();
    renderWithClient();

    await user.click(await screen.findByRole('button', { name: 'Dismiss' }));
    expect(api.updateNudgeStatus).toHaveBeenCalledWith('token-123', 'nudge-1', 'DISMISSED');
  });
});
