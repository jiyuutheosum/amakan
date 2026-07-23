import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryPicker } from './CategoryPicker';

describe('CategoryPicker', () => {
  it('renders all 8 categories', () => {
    render(<CategoryPicker value={undefined} onChange={vi.fn()} />);
    expect(screen.getAllByRole('radio')).toHaveLength(8);
  });

  it('marks the selected category as checked', () => {
    render(<CategoryPicker value="FOOD_BAKED_GOODS" onChange={vi.fn()} />);
    expect(screen.getByRole('radio', { name: 'Food & Baked Goods' })).toHaveAttribute('aria-checked', 'true');
  });

  it('calls onChange with the clicked category', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CategoryPicker value={undefined} onChange={onChange} />);
    await user.click(screen.getByRole('radio', { name: 'Tailoring & Apparel' }));
    expect(onChange).toHaveBeenCalledWith('TAILORING_APPAREL');
  });
});
