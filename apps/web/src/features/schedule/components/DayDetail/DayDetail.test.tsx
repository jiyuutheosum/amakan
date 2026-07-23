import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DayDetail } from './DayDetail';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../../api';
import type { MonthDaySummary } from '../../api';

vi.mock('../../api');

const summary: MonthDaySummary = {
  date: '2026-07-10',
  orderCount: 1,
  totalHours: null,
  isBlocked: false,
  isOverCapacity: false,
  cashSummary: { totalDue: 500, totalCollected: 150, totalRemaining: 350 },
};

function renderWithProviders(daySummary = summary, capacityModel: 'FIXED' | 'DURATION' | 'MANUAL' = 'MANUAL') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <DayDetail daySummary={daySummary} capacityModel={capacityModel} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('DayDetail', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('shows the cash summary derived from the order data', async () => {
    vi.mocked(api.getDaySchedule).mockResolvedValue({ orders: [], cashSummary: summary.cashSummary });
    renderWithProviders();
    expect(screen.getByText('₱500.00')).toBeInTheDocument();
    expect(screen.getByText('₱150.00')).toBeInTheDocument();
    expect(screen.getByText('₱350.00')).toBeInTheDocument();
  });

  it('shows a block/unblock toggle only for the MANUAL capacity model', async () => {
    vi.mocked(api.getDaySchedule).mockResolvedValue({ orders: [], cashSummary: summary.cashSummary });
    renderWithProviders(summary, 'FIXED');
    expect(screen.queryByRole('button', { name: /block date/i })).not.toBeInTheDocument();
  });

  it('blocks the date when toggled while unblocked', async () => {
    vi.mocked(api.getDaySchedule).mockResolvedValue({ orders: [], cashSummary: summary.cashSummary });
    vi.mocked(api.createBlockedDate).mockResolvedValue({ id: 'b1', date: '2026-07-10', reason: null });
    const user = userEvent.setup();
    renderWithProviders();

    await user.click(await screen.findByRole('button', { name: 'Block date' }));
    expect(api.createBlockedDate).toHaveBeenCalledWith('token-123', '2026-07-10', undefined);
  });

  it('unblocks the date when toggled while blocked', async () => {
    vi.mocked(api.getDaySchedule).mockResolvedValue({ orders: [], cashSummary: summary.cashSummary });
    vi.mocked(api.removeBlockedDate).mockResolvedValue(null);
    const user = userEvent.setup();
    renderWithProviders({ ...summary, isBlocked: true });

    await user.click(await screen.findByRole('button', { name: 'Unblock date' }));
    expect(api.removeBlockedDate).toHaveBeenCalledWith('token-123', '2026-07-10');
  });
});
