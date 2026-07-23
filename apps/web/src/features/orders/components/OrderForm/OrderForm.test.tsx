import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrderForm } from './OrderForm';
import { useSessionStore } from '@/features/auth/store';

describe('OrderForm', () => {
  beforeEach(() => {
    useSessionStore.getState().clearSession();
  });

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

  it('renders general-depth fields for each of the 6 Phase 8 categories', () => {
    const cases: Array<[Parameters<typeof OrderForm>[0]['category'], string]> = [
      ['TAILORING_APPAREL', 'Garment type'],
      ['FURNITURE_WOODWORKING', 'Dimensions'],
      ['SIGNAGE_PRINTING', 'Customer is providing their own design/artwork'],
      ['REPAIR_CONTRACTING', 'Service type'],
      ['CATERING_EVENTS', 'Event type'],
      ['JEWELRY_ACCESSORIES', 'Personalization'],
    ];
    for (const [category, expectedLabel] of cases) {
      const { unmount } = render(<OrderForm category={category} onSubmit={vi.fn()} isSubmitting={false} />);
      expect(screen.getByLabelText(expectedLabel)).toBeInTheDocument();
      unmount();
    }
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

  it('shows Estimated hours only when the workspace capacity model is DURATION', () => {
    useSessionStore.setState({
      workspace: {
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'DURATION',
        dailyCapacity: null,
        dailyCapacityHours: 8,
      },
    });
    render(<OrderForm category="CRAFTS_SOUVENIRS" onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByLabelText('Estimated hours')).toBeInTheDocument();
  });

  it('hides Estimated hours for a FIXED-capacity workspace', () => {
    useSessionStore.setState({
      workspace: {
        id: 'ws-1',
        name: 'Ana Crafts',
        primaryCategory: 'CRAFTS_SOUVENIRS',
        role: 'OWNER',
        capacityModel: 'FIXED',
        dailyCapacity: 5,
        dailyCapacityHours: null,
      },
    });
    render(<OrderForm category="CRAFTS_SOUVENIRS" onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.queryByLabelText('Estimated hours')).not.toBeInTheDocument();
  });
});
