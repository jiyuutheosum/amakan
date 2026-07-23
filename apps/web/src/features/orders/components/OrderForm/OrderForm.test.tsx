import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrderForm } from './OrderForm';

describe('OrderForm', () => {
  it('renders crafts-specific fields for CRAFTS_SOUVENIRS', () => {
    render(<OrderForm category="CRAFTS_SOUVENIRS" onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByLabelText('Item type')).toBeInTheDocument();
    expect(screen.getByLabelText('Quantity')).toBeInTheDocument();
  });

  it('renders food-specific fields for FOOD_BAKED_GOODS', () => {
    render(<OrderForm category="FOOD_BAKED_GOODS" onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByLabelText('Flavor')).toBeInTheDocument();
    expect(screen.getByLabelText('Size')).toBeInTheDocument();
  });

  it('shows the coming-soon fallback for categories without a dedicated form', () => {
    render(<OrderForm category="TAILORING_APPAREL" onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByText(/coming soon/)).toBeInTheDocument();
  });

  it('blocks submit until required fields are valid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<OrderForm category="CRAFTS_SOUVENIRS" onSubmit={onSubmit} isSubmitting={false} />);

    await user.click(screen.getByRole('button', { name: 'Save order' }));

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a valid crafts order with pickup fulfillment', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<OrderForm category="CRAFTS_SOUVENIRS" onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Customer name'), 'Ben Cruz');
    await user.type(screen.getByLabelText('Customer phone'), '09171234567');
    await user.type(screen.getByLabelText('Total price (₱)'), '500');
    await user.type(screen.getByLabelText('Item type'), 'resin keychain');
    await user.type(screen.getByLabelText('Quantity'), '50');
    await user.selectOptions(screen.getByLabelText('Fulfillment'), 'PICKUP');
    await user.click(screen.getByRole('button', { name: 'Save order' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        customerName: 'Ben Cruz',
        customerPhone: '09171234567',
        totalPrice: 500,
        downPaymentPolicy: 'UNSET',
        categoryFields: expect.objectContaining({
          itemType: 'resin keychain',
          quantity: 50,
          fulfillmentMethod: 'PICKUP',
        }),
      }),
      expect.anything(),
    );
  });

  it('requires a down payment amount once "Down payment" is selected', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<OrderForm category="CRAFTS_SOUVENIRS" onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Customer name'), 'Ben Cruz');
    await user.type(screen.getByLabelText('Customer phone'), '09171234567');
    await user.type(screen.getByLabelText('Total price (₱)'), '500');
    await user.type(screen.getByLabelText('Item type'), 'resin keychain');
    await user.type(screen.getByLabelText('Quantity'), '50');
    await user.selectOptions(screen.getByLabelText('Fulfillment'), 'PICKUP');
    await user.click(screen.getByRole('radio', { name: 'Down payment' }));
    await user.click(screen.getByRole('button', { name: 'Save order' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Amount')).toBeInTheDocument();
  });
});
