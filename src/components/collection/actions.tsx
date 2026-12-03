'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { Action, Frame, cx } from './shared';
import type { Appearance, Choice, ValueProps } from './shared';

export interface CopyButtonProps extends Appearance {
  value: string;
  label?: string;
  onCopy?: () => void;
}
export const CopyButton = React.forwardRef<HTMLDivElement, CopyButtonProps>(function CopyButton(
  { value, label = 'Copy', onCopy, ...appearance }: CopyButtonProps,
  ref,
) {
  const [status, setStatus] = React.useState('');
  React.useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <Frame ref={ref} {...appearance}>
      <Action
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setStatus('Copied');
            onCopy?.();
          } catch {
            setStatus('Copy unavailable. Select the text to copy.');
          }
        }}
      >
        {' '}
        <span aria-hidden="true">⧉</span> {label}
      </Action>
      <span role="status" className="us-small">
        {status}
      </span>
    </Frame>
  );
});
export interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel?: string;
}
export const LoadingButton = React.forwardRef<HTMLButtonElement, LoadingButtonProps>(
  function LoadingButton(
    {
      loading = false,
      loadingLabel = 'Working…',
      children,
      disabled,
      className,
      ...props
    }: LoadingButtonProps,
    ref,
  ) {
    return (
      <Action
        ref={ref}
        {...props}
        className={cx('us us-primary', className)}
        disabled={disabled || loading}
        aria-busy={loading}
      >
        {loading && <span className="us-spinner" aria-hidden="true" />}
        {loading ? loadingLabel : children}
      </Action>
    );
  },
);
export interface ConfirmButtonProps extends Appearance {
  children: React.ReactNode;
  confirmLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
}
export const ConfirmButton = React.forwardRef<HTMLDivElement, ConfirmButtonProps>(
  function ConfirmButton(
    {
      children,
      confirmLabel = 'Confirm action',
      onConfirm,
      disabled,
      ...appearance
    }: ConfirmButtonProps,
    ref,
  ) {
    const [armed, setArmed] = React.useState(false);
    const trigger = React.useRef<HTMLButtonElement>(null);
    const cancel = () => {
      setArmed(false);
      trigger.current?.focus();
    };
    return (
      <Frame
        ref={ref}
        {...appearance}
        className={cx('us-row', appearance.className)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancel();
        }}
      >
        <button
          ref={trigger}
          type="button"
          className="us-button"
          disabled={disabled}
          aria-expanded={armed}
          onClick={() => {
            if (armed) {
              onConfirm();
              setArmed(false);
            } else setArmed(true);
          }}
        >
          {armed ? confirmLabel : children}
        </button>
        {armed && <Action onClick={cancel}>Cancel</Action>}
        <span className="us-sr" role="status">
          {armed ? 'Activate again to confirm, or cancel.' : ''}
        </span>
      </Frame>
    );
  },
);
export interface ToggleGroupProps extends Appearance, ValueProps<string[]> {
  label: string;
  options: Choice[];
  disabled?: boolean;
}
export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
  {
    label,
    options,
    value,
    defaultValue = [],
    onValueChange,
    disabled,
    ...appearance
  }: ToggleGroupProps,
  ref,
) {
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  return (
    <Frame
      ref={ref}
      {...appearance}
      className={cx('us-row', appearance.className)}
      role="group"
      aria-label={label}
    >
      {options.map((option) => (
        <Action
          key={option.value}
          disabled={disabled || option.disabled}
          aria-pressed={selected.includes(option.value)}
          onClick={() =>
            setSelected(
              selected.includes(option.value)
                ? selected.filter((v) => v !== option.value)
                : [...selected, option.value],
            )
          }
        >
          {option.label}
        </Action>
      ))}
    </Frame>
  );
});
export interface DownloadButtonProps extends Appearance {
  content: string;
  filename: string;
  label?: string;
  mimeType?: string;
}
export const DownloadButton = React.forwardRef<HTMLDivElement, DownloadButtonProps>(
  function DownloadButton(
    {
      content,
      filename,
      label = 'Download file',
      mimeType = 'text/plain',
      ...appearance
    }: DownloadButtonProps,
    ref,
  ) {
    const [done, setDone] = React.useState(false);
    return (
      <Frame ref={ref} {...appearance}>
        <Action
          onClick={() => {
            const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setDone(true);
          }}
        >
          ↓ {label}
        </Action>
        <span role="status" className="us-small">
          {done ? 'Download requested' : ''}
        </span>
      </Frame>
    );
  },
);
