import * as React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ExpandableProductCard } from '../src';

const props = {
  title: 'Series 9',
  heading: 'Forged durability',
  description: 'Precision milled steel.',
  specifications: [{ label: 'Hardness', value: 58, unit: 'HRC' }],
};

describe('ExpandableProductCard', () => {
  it('expands and collapses using the native trigger', () => {
    render(<ExpandableProductCard {...props} />);
    const button = screen.getByRole('button', { name: 'Series 9' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('region')).toBeTruthy();
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('supports controlled expansion', () => {
    const change = vi.fn();
    render(<ExpandableProductCard {...props} open={false} onOpenChange={change} />);
    const button = screen.getByRole('button', { name: 'Series 9' });
    fireEvent.click(button);
    expect(change).toHaveBeenCalledWith(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });
});
