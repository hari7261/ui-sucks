import * as React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Accordion } from '../src/components/accordion';

const items = [
  { value: 'first', title: 'First', content: 'First panel' },
  { value: 'disabled', title: 'Unavailable', content: 'Disabled panel', disabled: true },
  { value: 'last', title: 'Last', content: 'Last panel' },
];

describe('Accordion', () => {
  it('opens one panel at a time and connects accessible IDs', async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} defaultValue={['first']} />);
    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'First' })).toHaveAttribute('id', first.getAttribute('aria-controls'));
    await user.click(last);
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('First panel')).not.toBeVisible();
    expect(screen.getByText('Last panel')).toBeVisible();
    await user.click(last);
    expect(screen.getByText('Last panel')).not.toBeVisible();
  });

  it('moves focus with arrows and Home/End, skipping disabled items', async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.keyboard('{End}{Enter}');
    expect(screen.getByText('Last panel')).toBeVisible();
  });

  it('supports multiple panels and controlled state', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    const { rerender } = render(<Accordion items={items} multiple value={['first']} onValueChange={change} />);
    await user.click(screen.getByRole('button', { name: 'Last' }));
    expect(change).toHaveBeenCalledWith(['first', 'last']);
    expect(screen.getByText('Last panel')).not.toBeVisible();
    rerender(<Accordion items={items} multiple value={['first', 'last']} onValueChange={change} />);
    expect(screen.getByText('First panel')).toBeVisible();
    expect(screen.getByText('Last panel')).toBeVisible();
  });

  it('keeps the last open panel when collapsing is disabled', async () => {
    const user = userEvent.setup();
    render(<Accordion items={items} defaultValue={['first']} collapsible={false} />);
    const first = screen.getByRole('button', { name: 'First' });
    expect(first).toHaveAttribute('aria-disabled', 'true');
    await user.click(first);
    expect(screen.getByText('First panel')).toBeVisible();
  });
});
