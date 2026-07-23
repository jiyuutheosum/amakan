import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PendingChangesIndicator } from './PendingChangesIndicator';
import { enqueueAction, offlineDb } from '../../offline-queue';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../../api';

vi.mock('../../api');

function setOnline(value: boolean) {
  Object.defineProperty(navigator, 'onLine', { value, configurable: true });
}

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PendingChangesIndicator />
    </QueryClientProvider>,
  );
}

describe('PendingChangesIndicator', () => {
  beforeEach(async () => {
    vi.resetAllMocks();
    setOnline(true);
    await offlineDb.pendingActions.clear();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('renders nothing when the queue is empty', () => {
    const { container } = renderWithClient();
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the pending count once an action is queued', async () => {
    // Offline here so the auto-sync effect doesn't race the assertion by clearing the queue.
    setOnline(false);
    await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'NEGOTIATING' });

    renderWithClient();

    expect(await screen.findByText(/1 pending change/)).toBeInTheDocument();
  });

  it('shows "(offline)" when there is no connection', async () => {
    setOnline(false);
    await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'NEGOTIATING' });
    renderWithClient();
    expect(await screen.findByText('(offline)')).toBeInTheDocument();
  });

  it('auto-syncs on mount when online and items are already queued', async () => {
    vi.mocked(api.updateStage).mockResolvedValue({} as any);
    await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'NEGOTIATING' });

    renderWithClient();

    await vi.waitFor(() => {
      expect(api.updateStage).toHaveBeenCalledWith('token-123', 'order-1', 'NEGOTIATING');
    });
    await vi.waitFor(async () => {
      expect(await offlineDb.pendingActions.count()).toBe(0);
    });
  });

  it('retries via "Sync now" after the automatic attempt fails', async () => {
    // Auto-sync fires immediately on mount since we're online; make it fail once so the
    // item (and the button) stick around, then let the manual retry succeed.
    vi.mocked(api.updateStage).mockRejectedValueOnce(new Error('network down')).mockResolvedValue({} as any);
    await enqueueAction({ type: 'UPDATE_STAGE', orderId: 'order-1', stage: 'NEGOTIATING' });
    const user = userEvent.setup();
    renderWithClient();

    // Wait for the failed automatic attempt to fully settle before interacting, so the
    // click isn't racing the effect's own (mocked) network call.
    await vi.waitFor(() => {
      expect(api.updateStage).toHaveBeenCalledTimes(1);
    });
    const button = await screen.findByRole('button', { name: 'Sync now' });
    await user.click(button);

    await vi.waitFor(() => {
      expect(api.updateStage).toHaveBeenCalledTimes(2);
    });
  });
});
