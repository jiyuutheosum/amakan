import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PhoneForm } from './PhoneForm';

describe('PhoneForm', () => {
  it('shows a validation error for an invalid phone number', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PhoneForm onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Mobile number'), '12345');
    await user.click(screen.getByRole('button', { name: 'Send code' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('valid PH mobile number');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits the normalized phone value when valid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PhoneForm onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Mobile number'), '09171234567');
    await user.click(screen.getByRole('button', { name: 'Send code' }));

    expect(onSubmit).toHaveBeenCalledWith('09171234567');
  });

  it('disables the submit button while submitting', () => {
    render(<PhoneForm onSubmit={vi.fn()} isSubmitting={true} />);
    expect(screen.getByRole('button', { name: 'Sending code…' })).toBeDisabled();
  });

  it('shows a server error message when provided', () => {
    render(<PhoneForm onSubmit={vi.fn()} isSubmitting={false} errorMessage="Too many requests." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Too many requests.');
  });
});
