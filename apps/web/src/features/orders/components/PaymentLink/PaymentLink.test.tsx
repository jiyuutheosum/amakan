import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PaymentLink } from './PaymentLink';
import { useSessionStore } from '@/features/auth/store';
import * as api from '../../api';

vi.mock('../../api');

function stubClipboard() {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
  });
}

function renderWithClient(props: Partial<React.ComponentProps<typeof PaymentLink>> = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PaymentLink orderId="order-1" canRequestDownPayment={true} canRequestBalance={true} {...props} />
    </QueryClientProvider>,
  );
}

describe('PaymentLink', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSessionStore.setState({ accessToken: 'token-123' });
  });

  it('renders nothing when neither payment type can be requested', () => {
    const { container } = renderWithClient({ canRequestDownPayment: false, canRequestBalance: false });
    expect(container).toBeEmptyDOMElement();
  });

  it('only shows the down payment button when balance cannot be requested', () => {
    renderWithClient({ canRequestBalance: false });
    expect(screen.getByRole('button', { name: 'Get down payment link' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Get balance link' })).not.toBeInTheDocument();
  });

  it('requests a down payment link and shows it for copying', async () => {
    vi.mocked(api.createPaymentLink).mockResolvedValue({ checkoutUrl: 'https://pay.maya.ph/chk_1' });
    const user = userEvent.setup();
    renderWithClient();

    await user.click(screen.getByRole('button', { name: 'Get down payment link' }));

    expect(await screen.findByText('https://pay.maya.ph/chk_1')).toBeInTheDocument();
    expect(api.createPaymentLink).toHaveBeenCalledWith('token-123', 'order-1', 'DOWNPAYMENT');
  });

  it('copies the link to the clipboard', async () => {
    vi.mocked(api.createPaymentLink).mockResolvedValue({ checkoutUrl: 'https://pay.maya.ph/chk_2' });
    const user = userEvent.setup();
    stubClipboard();
    renderWithClient();

    await user.click(screen.getByRole('button', { name: 'Get balance link' }));
    await screen.findByText('https://pay.maya.ph/chk_2');
    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://pay.maya.ph/chk_2');
    expect(await screen.findByRole('button', { name: 'Copied!' })).toBeInTheDocument();
  });

  it('shows an error message when the link request fails', async () => {
    vi.mocked(api.createPaymentLink).mockRejectedValue(new Error('network down'));
    const user = userEvent.setup();
    renderWithClient();

    await user.click(screen.getByRole('button', { name: 'Get down payment link' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not create payment link.');
  });
});
