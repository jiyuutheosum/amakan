import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { UsageBar } from './UsageBar';

describe('UsageBar', () => {
  it('shows the used/limit counts', () => {
    render(<UsageBar label="Staff seats" used={1} limit={2} />);
    expect(screen.getByText('Staff seats')).toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });

  it('sets the fill width proportional to usage', () => {
    render(<UsageBar label="Photos" used={15} limit={30} />);
    expect(screen.getByTestId('usage-bar-fill').style.width).toBe('50%');
  });

  it('caps the fill at 100% when over the limit', () => {
    render(<UsageBar label="Photos" used={40} limit={30} />);
    expect(screen.getByTestId('usage-bar-fill').style.width).toBe('100%');
  });

  it('renders the count in a distinct style once at the cap', () => {
    render(<UsageBar label="Photos" used={30} limit={30} />);
    expect(screen.getByText('30 / 30')).toHaveClass('text-danger-700');
  });
});
