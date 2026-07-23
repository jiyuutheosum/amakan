import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OrderListItem } from './OrderListItem';
import type { OrderListItem as OrderListItemType } from '../../api';

const order: OrderListItemType = {
  id: 'order-1',
  category: 'CRAFTS_SOUVENIRS',
  customerName: 'Ben Cruz',
  customerPhone: '+639171234567',
  stage: 'NEGOTIATING',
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
};

describe('OrderListItem', () => {
  it('shows the customer, summary, price, and status tracks', () => {
    render(
      <MemoryRouter>
        <OrderListItem order={order} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Ben Cruz')).toBeInTheDocument();
    expect(screen.getByText('50x resin keychain')).toBeInTheDocument();
    expect(screen.getByText(/500\.00/)).toBeInTheDocument();
    expect(screen.getByText('Negotiating')).toBeInTheDocument();
  });

  it('links to the order detail page', () => {
    render(
      <MemoryRouter>
        <OrderListItem order={order} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', '/orders/order-1');
  });
});
