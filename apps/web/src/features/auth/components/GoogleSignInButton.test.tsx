import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GoogleSignInButton } from './GoogleSignInButton';

beforeEach(() => {
  window.google = {
    accounts: {
      id: {
        initialize: vi.fn(),
        prompt: vi.fn(),
      },
    },
  };
});

describe('GoogleSignInButton', () => {
  it('triggers the Google prompt on click once the script is ready', async () => {
    const user = userEvent.setup();
    render(<GoogleSignInButton onCredential={vi.fn()} isSubmitting={false} />);

    const button = await screen.findByRole('button', { name: /sign in with google/i });
    await user.click(button);

    expect(window.google?.accounts.id.prompt).toHaveBeenCalled();
  });

  it('disables the button while submitting', () => {
    render(<GoogleSignInButton onCredential={vi.fn()} isSubmitting={true} />);
    expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
  });

  it('shows a server error message when provided', () => {
    render(<GoogleSignInButton onCredential={vi.fn()} isSubmitting={false} errorMessage="Invalid Google token." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid Google token.');
  });
});
