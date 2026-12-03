import * as React from 'react';
export interface Choice {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface ValueProps<T> {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
}
export interface Appearance {
  className?: string;
  style?: React.CSSProperties;
}
export const cx = (...names: (string | undefined | false)[]) => names.filter(Boolean).join(' ');
export const Frame = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function Frame({ className, ...props }, ref) {
    return <div {...props} ref={ref} className={cx('us', className)} />;
  },
);
export const Action = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(function Action({ className, ...props }, ref) {
  return <button type="button" {...props} ref={ref} className={cx('us-button', className)} />;
});
export function FieldLabel({
  label,
  children,
  hint,
  htmlFor,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
  htmlFor: string;
}) {
  return (
    <div className="us-field">
      <label className="us-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && (
        <span id={htmlFor + '-hint'} className="us-muted us-small">
          {hint}
        </span>
      )}
    </div>
  );
}
export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);
