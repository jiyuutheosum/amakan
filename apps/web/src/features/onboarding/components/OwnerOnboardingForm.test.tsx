import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OwnerOnboardingForm } from './OwnerOnboardingForm';

describe('OwnerOnboardingForm', () => {
  it('requires name, business name, and a category before submitting', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<OwnerOnboardingForm onSubmit={onSubmit} isSubmitting={false} />);

    await user.click(screen.getByRole('button', { name: 'Create workspace' }));

    expect(await screen.findAllByRole('alert')).not.toHaveLength(0);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits owner name, business name, and picked category', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<OwnerOnboardingForm onSubmit={onSubmit} isSubmitting={false} />);

    await user.type(screen.getByLabelText('Your name'), 'Ana');
    await user.type(screen.getByLabelText('Business name'), 'Ana Crafts');
    await user.click(screen.getByRole('radio', { name: 'Crafts & Souvenirs' }));
    await user.click(screen.getByRole('button', { name: 'Create workspace' }));

    expect(onSubmit).toHaveBeenCalledWith(
      { ownerName: 'Ana', name: 'Ana Crafts', primaryCategory: 'CRAFTS_SOUVENIRS' },
      expect.anything(),
    );
  });
});
