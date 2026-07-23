import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OrderList } from './OrderList';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../../api';

vi.mock('../../api');

function renderWithProviders() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <OrderList />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('OrderList', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('shows an empty state when there are no orders', async () => {
    vi.mocked(api.listOrders).mockResolvedValue([]);
    renderWithProviders();
    expect(await screen.findByText(/No orders yet/)).toBeInTheDocument();
  });

  it('renders a row per order', async () => {
    vi.mocked(api.listOrders).mockResolvedValue([
      {
        id: 'order-1',
        category: 'CRAFTS_SOUVENIRS',
        customerName: 'Ben Cruz',
        customerPhone: '+639171234567',
        stage: 'INQUIRY',
        productionStatus: 'NOT_STARTED',
        paymentStatus: 'UNPAID',
        downPaymentPolicy: 'UNSET',
        downPaymentAmount: null,
        totalPrice: '500.00',
        dueDate: null,
        notes: null,
        estimatedHours: null,
        categoryFields: {},
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
    renderWithProviders();
    expect(await screen.findByText('Ben Cruz')).toBeInTheDocument();
  });
});
