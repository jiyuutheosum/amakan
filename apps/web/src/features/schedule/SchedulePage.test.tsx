import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SchedulePage } from './SchedulePage';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

function makeMonth(overrides: Partial<api.MonthScheduleResponse> = {}): api.MonthScheduleResponse {
  const daysInMonth = 31;
  return {
    capacityModel: 'MANUAL',
    dailyCapacity: null,
    dailyCapacityHours: null,
    days: Array.from({ length: daysInMonth }, (_, i) => ({
      date: `2026-07-${String(i + 1).padStart(2, '0')}`,
      orderCount: 0,
      totalHours: null,
      isBlocked: false,
      isOverCapacity: false,
      cashSummary: { totalDue: 0, totalCollected: 0, totalRemaining: 0 },
    })),
    ...overrides,
  };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <SchedulePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('SchedulePage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({
      accessToken: 'token-123',
      workspace: { id: 'ws-1', name: 'Ana Crafts', primaryCategory: 'CRAFTS_SOUVENIRS', role: 'OWNER', capacityModel: 'MANUAL', dailyCapacity: null, dailyCapacityHours: null },
    });
  });

  it('renders the calendar grid once data loads', async () => {
    vi.mocked(api.getMonthSchedule).mockResolvedValue(makeMonth());
    renderPage();
    expect(await screen.findAllByRole('button', { name: /2026-07/ })).toHaveLength(31);
  });

  it('shows the day detail panel once a day is selected', async () => {
    vi.mocked(api.getMonthSchedule).mockResolvedValue(makeMonth());
    vi.mocked(api.getDaySchedule).mockResolvedValue({ orders: [], cashSummary: { totalDue: 0, totalCollected: 0, totalRemaining: 0 } });
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole('button', { name: /2026-07-15/ }));
    expect(await screen.findByRole('button', { name: 'Block date' })).toBeInTheDocument();
  });
});
