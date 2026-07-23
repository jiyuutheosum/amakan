import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadges } from './StatusBadges';

describe('StatusBadges', () => {
  it('always renders all three tracks, never collapsed into one', () => {
    render(<StatusBadges stage="CONFIRMED" productionStatus="IN_PROGRESS" paymentStatus="DOWNPAYMENT_RECEIVED" />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.getByText('Down payment received')).toBeInTheDocument();
  });
});
