'use client';
import * as React from 'react';
import { cx } from './shared';

export interface NewsletterSignupProps {
  onSubscribe: (email: string) => void | Promise<void>;
  title?: React.ReactNode;
  description?: string;
  buttonLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

export function NewsletterSignup({
  onSubscribe,
  title = <>One useful<br />email a week.</>,
  description = 'Workflows, prompts and tools we actually use. No spam, unsubscribe any time.',
  buttonLabel = 'Subscribe',
  className,
  style,
}: NewsletterSignupProps) {
  const [email, setEmail] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  const busy = React.useRef(false);
  const id = React.useId();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || !email.trim()) return;
    busy.current = true;
    setStatus('pending');
    try {
      await onSubscribe(email.trim());
      setEmail('');
      setStatus('success');
    } catch {
      setStatus('error');
    } finally {
      busy.current = false;
    }
  }

  return (
    <div className={cx('us-newsletter', className)} style={style}>
      <div className="us-newsletter-card">
        <div className="us-newsletter-bar">
          <span className="us-newsletter-lights" aria-hidden="true"><i /><i /><i /></span>
          <span>{'// 10 '}<span>Newsletter</span></span>
        </div>
        <div className="us-newsletter-body">
          <div className="us-newsletter-command" aria-hidden="true">
            <span>&gt;</span> subscribe --weekly <i />
          </div>
          <h2 id={id + '-title'}>{title}</h2>
          <p id={id + '-description'}>{description}</p>
          <form aria-labelledby={id + '-title'} aria-busy={status === 'pending'} onSubmit={submit}>
            <input aria-label="Email address" aria-describedby={id + '-description'} type="email"
              name="email" autoComplete="email" required placeholder="you@example.com"
              disabled={status === 'pending'} value={email}
              onChange={(event) => { setEmail(event.target.value); setStatus('idle'); }} />
            <button type="submit" disabled={status === 'pending'}>
              {status === 'pending' ? 'Subscribing…' : buttonLabel}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <div role="status" className="us-newsletter-status">
            {status === 'success' ? 'Subscribed successfully!' : status === 'error' ? 'Subscription failed. Please try again.' : ''}
          </div>
        </div>
      </div>
    </div>
  );
}
