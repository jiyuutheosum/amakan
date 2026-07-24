import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BillingPage } from './BillingPage';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

function renderWithClient() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <BillingPage />
    </QueryClientProvider>,
  );
}

describe('BillingPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('shows the trial badge and days remaining', async () => {
    vi.mocked(api.getBillingSummary).mockResolvedValue({
      tier: 'TRIAL',
      trialEndsAt: '2026-08-01T00:00:00.000Z',
      trialDaysRemaining: 5,
      limits: { maxSeats: 10, maxOrderPhotos: 500, maxPushSendsPerMonth: 500 },
      usage: { seats: 1, orderPhotos: 12, pushSendsThisMonth: 3 },
    });
    renderWithClient();

    expect(await screen.findByText('Trial')).toBeInTheDocument();
    expect(screen.getByText('5 days left in trial')).toBeInTheDocument();
    expect(screen.getByText('1 / 10')).toBeInTheDocument();
    expect(screen.getByText('12 / 500')).toBeInTheDocument();
    expect(screen.getByText('3 / 500')).toBeInTheDocument();
  });

  it('singularizes "1 day left"', async () => {
    vi.mocked(api.getBillingSummary).mockResolvedValue({
      tier: 'TRIAL',
      trialEndsAt: '2026-08-01T00:00:00.000Z',
      trialDaysRemaining: 1,
      limits: { maxSeats: 10, maxOrderPhotos: 500, maxPushSendsPerMonth: 500 },
      usage: { seats: 1, orderPhotos: 0, pushSendsThisMonth: 0 },
    });
    renderWithClient();
    expect(await screen.findByText('1 day left in trial')).toBeInTheDocument();
  });

  it('shows a downgrade notice once on the Free tier', async () => {
    vi.mocked(api.getBillingSummary).mockResolvedValue({
      tier: 'FREE',
      trialEndsAt: null,
      trialDaysRemaining: null,
      limits: { maxSeats: 2, maxOrderPhotos: 30, maxPushSendsPerMonth: 30 },
      usage: { seats: 1, orderPhotos: 5, pushSendsThisMonth: 1 },
    });
    renderWithClient();

    expect(await screen.findByText('Free')).toBeInTheDocument();
    expect(screen.getByText(/now on the Free plan/)).toBeInTheDocument();
  });
});
