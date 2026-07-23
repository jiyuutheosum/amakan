import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OtpForm } from './OtpForm';

describe('OtpForm', () => {
  it('shows the phone number the code was sent to', () => {
    render(
      <OtpForm
        phone="+639171234567"
        onSubmit={vi.fn()}
        onResend={vi.fn()}
        resendDisabled={false}
        isSubmitting={false}
      />,
    );
    expect(screen.getByText('+639171234567')).toBeInTheDocument();
  });

  it('validates the code length before submitting', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <OtpForm phone="+639171234567" onSubmit={onSubmit} onResend={vi.fn()} resendDisabled={false} isSubmitting={false} />,
    );

    await user.type(screen.getByLabelText('Verification code'), '123');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('6-digit code');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a valid 6-digit code', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <OtpForm phone="+639171234567" onSubmit={onSubmit} onResend={vi.fn()} resendDisabled={false} isSubmitting={false} />,
    );

    await user.type(screen.getByLabelText('Verification code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(onSubmit).toHaveBeenCalledWith('123456');
  });

  it('disables resend while on cooldown', () => {
    render(
      <OtpForm phone="+639171234567" onSubmit={vi.fn()} onResend={vi.fn()} resendDisabled={true} isSubmitting={false} />,
    );
    expect(screen.getByRole('button', { name: 'Resend code' })).toBeDisabled();
  });
});
