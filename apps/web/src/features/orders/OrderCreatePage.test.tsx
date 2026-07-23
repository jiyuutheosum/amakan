import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OrderCreatePage } from './OrderCreatePage';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <OrderCreatePage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('OrderCreatePage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({
      accessToken: 'token-123',
      workspace: {
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'MANUAL',
        dailyCapacity: null,
        dailyCapacityHours: null,
      },
    });
  });

  it('renders the form pre-scoped to the workspace category', () => {
    renderPage();
    expect(screen.getByLabelText('Item type')).toBeInTheDocument();
  });

  it('creates the order using the workspace primary category', async () => {
    vi.mocked(api.createOrder).mockResolvedValue({
      id: 'order-1',
      category: 'CRAFTS_SOUVENIRS',
      customerName: 'Ben Cruz',
      customerPhone: '+639171234567',
      stage: 'INQUIRY',
      productionStatus: 'NOT_STARTED',
      paymentStatus: 'UNPAID',
      downPaymentPolicy: 'UNSET',
      downPaymentAmount: null,
      totalPrice: '500',
      dueDate: null,
      notes: null,
      estimatedHours: null,
      categoryFields: {},
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Customer name'), 'Ben Cruz');
    await user.type(screen.getByLabelText('Customer phone'), '09171234567');
    await user.type(screen.getByLabelText('Total price (₱)'), '500');
    await user.type(screen.getByLabelText('Item type'), 'resin keychain');
    await user.type(screen.getByLabelText('Quantity'), '50');
    await user.selectOptions(screen.getByLabelText('Fulfillment'), 'PICKUP');
    await user.click(screen.getByRole('button', { name: 'Create order' }));

    await vi.waitFor(() => {
      expect(api.createOrder).toHaveBeenCalledWith(
        'token-123',
        expect.objectContaining({ category: 'CRAFTS_SOUVENIRS', customerName: 'Ben Cruz' }),
      );
    });
  });
});
