'use client';
import * as React from 'react';
import { Action, Frame, cx, clamp } from './shared';
import type { Appearance } from './shared';
export interface InlineNoticeProps extends Appearance {
  title: string;
  children?: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  tone?: 'info' | 'success' | 'warning';
}
export const InlineNotice = React.forwardRef<HTMLDivElement, InlineNoticeProps>(
  function InlineNotice(
    { title, children, dismissible, onDismiss, tone = 'info', ...appearance }: InlineNoticeProps,
    ref,
  ) {
    const [visible, setVisible] = React.useState(true);
    if (!visible) return null;
    return (
      <Frame ref={ref} {...appearance} className={cx('us-notice', appearance.className)}>
        <span aria-hidden="true">{tone === 'success' ? '✓' : tone === 'warning' ? '!' : 'i'}</span>
        <div className="us-grow" role="status">
          <strong>{title}</strong>
          {children && <div className="us-muted">{children}</div>}
        </div>
        {dismissible && (
          <Action
            aria-label="Dismiss notice"
            onClick={() => {
              setVisible(false);
              onDismiss?.();
            }}
          >
            ×
          </Action>
        )}
      </Frame>
    );
  },
);
export interface BannerProps extends Appearance {
  children: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
}
export const Banner = React.forwardRef<HTMLDivElement, BannerProps>(function Banner(
  { children, action, onDismiss, ...appearance }: BannerProps,
  ref,
) {
  const [visible, setVisible] = React.useState(true);
  return visible ? (
    <Frame ref={ref} {...appearance} className={cx('us-banner', appearance.className)}>
      <span className="us-grow">{children}</span>
      {action}
      <Action
        aria-label="Dismiss banner"
        onClick={() => {
          setVisible(false);
          onDismiss?.();
        }}
      >
        ×
      </Action>
    </Frame>
  ) : null;
});
export interface SpinnerProps extends Appearance {
  label?: string;
  size?: number;
}
export const Spinner = React.forwardRef<HTMLDivElement, SpinnerProps>(function Spinner(
  { label = 'Loading', size = 20, ...appearance }: SpinnerProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance} className={cx('us-row', appearance.className)} role="status">
      <span className="us-spinner" style={{ width: size, height: size }} aria-hidden="true" />
      <span>{label}</span>
    </Frame>
  );
});
export interface CircularProgressProps extends Appearance {
  value: number;
  max?: number;
  label: string;
  size?: number;
}
export const CircularProgress = React.forwardRef<HTMLDivElement, CircularProgressProps>(
  function CircularProgress(
    { value, max = 100, label, size = 112, ...appearance }: CircularProgressProps,
    ref,
  ) {
    const bound = Math.max(1, max),
      current = clamp(value, 0, bound),
      percent = Math.round((current / bound) * 100);
    return (
      <Frame
        ref={ref}
        {...appearance}
        className={cx('us-ring', appearance.className)}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={bound}
        aria-valuenow={current}
        style={{ width: size, ...appearance.style }}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="us-ring-track" cx="50" cy="50" r="42" />
          <circle
            className="us-ring-value"
            cx="50"
            cy="50"
            r="42"
            pathLength="100"
            strokeDasharray={`${percent} 100`}
          />
        </svg>
        <strong aria-hidden="true">{percent}%</strong>
      </Frame>
    );
  },
);
export interface CountdownProps extends Appearance {
  seconds: number;
  label?: string;
  onComplete?: () => void;
}
export const Countdown = React.forwardRef<HTMLDivElement, CountdownProps>(function Countdown(
  { seconds, label = 'Time remaining', onComplete, ...appearance }: CountdownProps,
  ref,
) {
  const duration = Math.max(0, Math.floor(seconds));
  const [remaining, setRemaining] = React.useState(duration);
  const [running, setRunning] = React.useState(false);
  const callback = React.useRef(onComplete);
  callback.current = onComplete;
  React.useEffect(() => {
    if (!running) return;
    const deadline = Date.now() + remaining * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (!next) {
        setRunning(false);
        clearInterval(timer);
        callback.current?.();
      }
    }, 200);
    return () => clearInterval(timer); /* remaining is captured when starting or resuming. */
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame ref={ref} {...appearance} className={cx('us-panel', appearance.className)}>
      <span className="us-muted">{label}</span>
      <div className="us-countdown" role="timer" aria-label={label}>
        {String(Math.floor(remaining / 60)).padStart(2, '0')}
        <span>:</span>
        {String(remaining % 60).padStart(2, '0')}
      </div>
      <div className="us-row">
        <Action disabled={!remaining} onClick={() => setRunning(!running)}>
          {running ? 'Pause' : 'Start'}
        </Action>
        <Action
          onClick={() => {
            setRunning(false);
            setRemaining(duration);
          }}
        >
          Reset
        </Action>
      </div>
      <span role="status" className="us-small">
        {!remaining ? 'Timer complete' : ''}
      </span>
    </Frame>
  );
});
