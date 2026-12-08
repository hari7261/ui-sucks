import * as React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { StudioButton, studioButtonVariants } from '../src';

describe('StudioButton', () => {
  it('renders all 35 variants', () => {
    render(<>{studioButtonVariants.map(variant => <StudioButton key={variant} variant={variant}>{variant}</StudioButton>)}</>);
    expect(screen.getAllByRole('button')).toHaveLength(35);
  });
  it('supports native actions and disabled state', () => {
    const click = vi.fn();
    const { rerender } = render(<StudioButton onClick={click}>Save</StudioButton>);
    fireEvent.click(screen.getByRole('button'));
    expect(click).toHaveBeenCalledTimes(1);
    rerender(<StudioButton disabled onClick={click}>Save</StudioButton>);
    fireEvent.click(screen.getByRole('button'));
    expect(click).toHaveBeenCalledTimes(1);
  });
});
