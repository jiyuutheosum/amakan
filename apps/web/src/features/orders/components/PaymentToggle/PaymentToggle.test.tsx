import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PaymentToggle } from './PaymentToggle';

describe('PaymentToggle', () => {
  it('renders three distinct, mutually exclusive states', () => {
    render(<PaymentToggle policy="UNSET" amount={undefined} onPolicyChange={vi.fn()} onAmountChange={vi.fn()} />);
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(3);
    expect(radios[0]).toHaveAttribute('aria-checked', 'true');
    expect(radios[1]).toHaveAttribute('aria-checked', 'false');
    expect(radios[2]).toHaveAttribute('aria-checked', 'false');
  });

  it('does not show an amount field when policy is UNSET or NOT_REQUIRED', () => {
    const { rerender } = render(
      <PaymentToggle policy="UNSET" amount={undefined} onPolicyChange={vi.fn()} onAmountChange={vi.fn()} />,
    );
    expect(screen.queryByLabelText('Amount')).not.toBeInTheDocument();

    rerender(<PaymentToggle policy="NOT_REQUIRED" amount={undefined} onPolicyChange={vi.fn()} onAmountChange={vi.fn()} />);
    expect(screen.queryByLabelText('Amount')).not.toBeInTheDocument();
  });

  it('shows the amount field only when policy is REQUIRED', () => {
    render(<PaymentToggle policy="REQUIRED" amount={100} onPolicyChange={vi.fn()} onAmountChange={vi.fn()} />);
    expect(screen.getByLabelText('Amount')).toBeInTheDocument();
  });

  it('calls onPolicyChange when a different state is picked', async () => {
    const user = userEvent.setup();
    const onPolicyChange = vi.fn();
    render(<PaymentToggle policy="UNSET" amount={undefined} onPolicyChange={onPolicyChange} onAmountChange={vi.fn()} />);
    await user.click(screen.getByRole('radio', { name: 'No down payment' }));
    expect(onPolicyChange).toHaveBeenCalledWith('NOT_REQUIRED');
  });

  it('calls onAmountChange as a number', () => {
    const onAmountChange = vi.fn();
    render(<PaymentToggle policy="REQUIRED" amount={undefined} onPolicyChange={vi.fn()} onAmountChange={onAmountChange} />);
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '250' } });
    expect(onAmountChange).toHaveBeenLastCalledWith(250);
  });
});
