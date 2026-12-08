import * as React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { NewsletterSignup } from '../src';

describe('NewsletterSignup', () => {
  it('submits the email and reports success', async () => {
    const subscribe = vi.fn().mockResolvedValue(undefined);
    render(<NewsletterSignup onSubscribe={subscribe} />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Email address' }), { target: { value: 'reader@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText('Subscribed successfully!')).toBeTruthy();
    expect(subscribe).toHaveBeenCalledWith('reader@example.com');
  });
  it('reports failure and retains the email', async () => {
    render(<NewsletterSignup onSubscribe={() => Promise.reject(new Error('offline'))} />);
    const input = screen.getByRole('textbox', { name: 'Email address' }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'reader@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText('Subscription failed. Please try again.')).toBeTruthy();
    expect(input.value).toBe('reader@example.com');
  });
});
