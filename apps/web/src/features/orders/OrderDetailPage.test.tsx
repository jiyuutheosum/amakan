import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OrderDetailPage } from './OrderDetailPage';
import { useSessionStore } from '@/features/auth/store';
import * as api from './api';

vi.mock('./api');

const baseOrder: api.OrderDetail = {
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
  categoryFields: { itemType: 'resin keychain', quantity: 50, fulfillmentMethod: 'PICKUP' },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  photos: [],
  editHistory: [],
  createdBy: { id: 'user-1', name: 'Ana', email: 'ana@example.com' },
};

function renderDetail() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/orders/order-1']}>
        <Routes>
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('OrderDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('shows the three independent status tracks and delete button for a pending order', async () => {
    vi.mocked(api.getOrder).mockResolvedValue(baseOrder);
    renderDetail();

    expect(await screen.findByText('Ben Cruz')).toBeInTheDocument();
    expect(screen.getByLabelText('Negotiation stage')).toHaveValue('INQUIRY');
    expect(screen.getByLabelText('Production status')).toHaveValue('NOT_STARTED');
    expect(screen.getByLabelText('Payment status')).toHaveValue('UNPAID');
    expect(screen.getAllByText('Inquiry').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Delete order' })).toBeInTheDocument();
  });

  it('hides the delete button once the order is confirmed', async () => {
    vi.mocked(api.getOrder).mockResolvedValue({ ...baseOrder, stage: 'CONFIRMED' });
    renderDetail();
    await screen.findByText('Ben Cruz');
    expect(screen.queryByRole('button', { name: 'Delete order' })).not.toBeInTheDocument();
  });

  it('updates the negotiation stage independently of production/payment', async () => {
    vi.mocked(api.getOrder).mockResolvedValue(baseOrder);
    vi.mocked(api.updateStage).mockResolvedValue({ ...baseOrder, stage: 'NEGOTIATING' });
    const user = userEvent.setup();
    renderDetail();

    await screen.findByText('Ben Cruz');
    await user.selectOptions(screen.getByLabelText('Negotiation stage'), 'NEGOTIATING');

    expect(api.updateStage).toHaveBeenCalledWith('token-123', 'order-1', 'NEGOTIATING');
  });
});
