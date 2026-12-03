'use client';
import * as React from 'react';
import { Frame, cx } from './shared';
export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  ratio?: number;
}
export const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(function AspectRatio(
  { ratio = 16 / 9, style, className, ...props }: AspectRatioProps,
  ref,
) {
  return (
    <Frame
      ref={ref}
      {...props}
      className={cx('us-aspect', className)}
      style={{ aspectRatio: ratio > 0 ? ratio : 1, ...style }}
    />
  );
});
export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: number;
}
export const Container = React.forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { maxWidth = 1120, style, ...props }: ContainerProps,
  ref,
) {
  return (
    <Frame
      ref={ref}
      {...props}
      style={{
        width: '100%',
        maxWidth,
        marginInline: 'auto',
        paddingInline: 'clamp(16px, 4vw, 32px)',
        ...style,
      }}
    />
  );
});
export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'horizontal' | 'vertical';
  gap?: number;
  align?: 'start' | 'center' | 'end' | 'stretch';
}
export const Stack = React.forwardRef<HTMLDivElement, StackProps>(function Stack(
  { direction = 'vertical', gap = 16, align = 'stretch', style, ...props }: StackProps,
  ref,
) {
  return (
    <Frame
      ref={ref}
      {...props}
      style={{
        display: 'flex',
        flexDirection: direction === 'vertical' ? 'column' : 'row',
        flexWrap: 'wrap',
        gap,
        alignItems: align,
        ...style,
      }}
    />
  );
});
export interface SplitPaneProps extends React.HTMLAttributes<HTMLDivElement> {
  primary: React.ReactNode;
  secondary: React.ReactNode;
  defaultRatio?: number;
  label?: string;
}
export const SplitPane = React.forwardRef<HTMLDivElement, SplitPaneProps>(function SplitPane(
  {
    primary,
    secondary,
    defaultRatio = 50,
    label = 'Panel width',
    className,
    ...props
  }: SplitPaneProps,
  ref,
) {
  const [ratio, setRatio] = React.useState(Math.min(75, Math.max(25, defaultRatio)));
  return (
    <Frame ref={ref} {...props} className={cx('us-split', className)}>
      <div
        className="us-split-panels"
        style={{ gridTemplateColumns: `minmax(0, ${ratio}fr) minmax(0, ${100 - ratio}fr)` }}
      >
        <div>{primary}</div>
        <div>{secondary}</div>
      </div>
      <label className="us-split-control">
        <span className="us-muted us-small">
          {label} · {ratio}%
        </span>
        <input
          type="range"
          min={25}
          max={75}
          value={ratio}
          onChange={(e) => setRatio(e.target.valueAsNumber)}
        />
      </label>
    </Frame>
  );
});
export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  height?: number;
  label: string;
}
export const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { height = 240, label, style, className, ...props }: ScrollAreaProps,
  ref,
) {
  return (
    <Frame
      ref={ref}
      {...props}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cx('us-scroll', className)}
      style={{ maxHeight: height, overflow: 'auto', overscrollBehavior: 'contain', ...style }}
    />
  );
});
