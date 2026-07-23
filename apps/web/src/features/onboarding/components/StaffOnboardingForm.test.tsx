import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StaffOnboardingForm } from './StaffOnboardingForm';

describe('StaffOnboardingForm', () => {
  it('validates the invite code length', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<StaffOnboardingForm onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Your name'), 'Ben');
    await user.type(screen.getByLabelText('Invite code'), 'AB');
    await user.click(screen.getByRole('button', { name: 'Join workspace' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('6-12 characters');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits staff name and invite code', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<StaffOnboardingForm onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Your name'), 'Ben');
    await user.type(screen.getByLabelText('Invite code'), 'ABCD1234');
    await user.click(screen.getByRole('button', { name: 'Join workspace' }));

    expect(onSubmit).toHaveBeenCalledWith(
      { staffName: 'Ben', inviteCode: 'ABCD1234' },
      expect.anything(),
    );
  });
});
