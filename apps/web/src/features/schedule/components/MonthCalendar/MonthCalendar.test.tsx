import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MonthCalendar } from './MonthCalendar';
import type { MonthDaySummary } from '../../api';

function day(date: string, overrides: Partial<MonthDaySummary> = {}): MonthDaySummary {
  return {
    date,
    orderCount: 0,
    totalHours: null,
    isBlocked: false,
    isOverCapacity: false,
    cashSummary: { totalDue: 0, totalCollected: 0, totalRemaining: 0 },
    ...overrides,
  };
}

const julyDays = Array.from({ length: 31 }, (_, i) => day(`2026-07-${String(i + 1).padStart(2, '0')}`));

describe('MonthCalendar', () => {
  it('renders one cell per day in the month', () => {
    render(<MonthCalendar year={2026} month={7} days={julyDays} selectedDate={null} onSelectDate={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(31);
  });

  it('shows the order count on a day that has orders', () => {
    const days = julyDays.map((d) => (d.date === '2026-07-10' ? day('2026-07-10', { orderCount: 3 }) : d));
    render(<MonthCalendar year={2026} month={7} days={days} selectedDate={null} onSelectDate={vi.fn()} />);
    expect(screen.getByRole('button', { name: /2026-07-10/ })).toHaveTextContent('3');
  });

  it('flags a blocked and over-capacity day in its accessible label', () => {
    const days = julyDays.map((d) =>
      d.date === '2026-07-10' ? day('2026-07-10', { isBlocked: true, isOverCapacity: true }) : d,
    );
    render(<MonthCalendar year={2026} month={7} days={days} selectedDate={null} onSelectDate={vi.fn()} />);
    expect(screen.getByLabelText('2026-07-10, blocked, over capacity')).toBeInTheDocument();
  });

  it('calls onSelectDate when a day is clicked', async () => {
    const user = userEvent.setup();
    const onSelectDate = vi.fn();
    render(<MonthCalendar year={2026} month={7} days={julyDays} selectedDate={null} onSelectDate={onSelectDate} />);
    await user.click(screen.getByRole('button', { name: /2026-07-15/ }));
    expect(onSelectDate).toHaveBeenCalledWith('2026-07-15');
  });
});
