import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopicCardTree } from './TopicCardTree';

describe('TopicCardTree', () => {
  it('shows the level-1 category cards first', () => {
    render(<TopicCardTree />);
    expect(screen.getByRole('button', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Payments' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Schedule' })).toBeInTheDocument();
  });

  it('drills into level-2 topics after picking a category', async () => {
    const user = userEvent.setup();
    render(<TopicCardTree />);
    await user.click(screen.getByRole('button', { name: 'Payments' }));
    expect(screen.getByRole('button', { name: /down payment/i })).toBeInTheDocument();
  });

  it('shows the canned answer after picking a topic', async () => {
    const user = userEvent.setup();
    render(<TopicCardTree />);
    await user.click(screen.getByRole('button', { name: 'Schedule' }));
    await user.click(screen.getByRole('button', { name: /How do I block a date/i }));
    expect(screen.getByText(/manual capacity model/)).toBeInTheDocument();
  });

  it('falls open to free text and shows a canned fallback on submit', async () => {
    const user = userEvent.setup();
    render(<TopicCardTree />);
    await user.click(screen.getByRole('button', { name: 'Something else? Ask a question' }));
    await user.type(screen.getByLabelText('Ask anything'), 'Do you support installment plans?');
    await user.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByText(/doesn't have a canned answer/)).toBeInTheDocument();
  });

  it('returns to the category list via Back', async () => {
    const user = userEvent.setup();
    render(<TopicCardTree />);
    await user.click(screen.getByRole('button', { name: 'Orders' }));
    await user.click(screen.getByRole('button', { name: '← Back' }));
    expect(screen.getByRole('button', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Payments' })).toBeInTheDocument();
  });
});
