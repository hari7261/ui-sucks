import * as React from 'react';
import { useReducedMotion } from '../../utils/motion';

import { useControllableState } from '../../utils/useControllableState';
import { control, visual } from '../../utils/visual';
import type { ButtonProps } from './button.types';

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>((props, forwardedRef) => {
  const {
    toggle = false,
    pressed,
    defaultPressed = false,
    onPressedChange,
    onClick,
    onPointerDown, onPointerUp, onPointerLeave, onPointerCancel, onPointerEnter,
    variant = 'solid',
    size = 'md',
    type = 'button',
    disabled,
    style,
    ...buttonProps
  } = props;
  const reducedMotion = useReducedMotion();
  const [down, setDown] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const [isPressed, setPressed] = useControllableState<boolean>({
    value: pressed,
    defaultValue: defaultPressed,
    onChange: onPressedChange,
  });

  const handleClick = React.useCallback<React.MouseEventHandler<HTMLButtonElement>>(
    (event) => {
      onClick?.(event);

      if (event.defaultPrevented || disabled || !toggle) {
        return;
      }

      setPressed((current) => !current);
    },
    [disabled, onClick, setPressed, toggle],
  );

  const sizeStyles: Record<NonNullable<ButtonProps['size']>, React.CSSProperties> = {
    sm: { minHeight: 30, padding: '4px 10px', fontSize: 12 },
    md: { minHeight: 36, padding: '7px 12px', fontSize: 14 },
    lg: { minHeight: 44, padding: '10px 16px', fontSize: 15 },
  };
  const variantStyles: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
    solid: { background: visual.accent, color: visual.onAccent, borderColor: visual.accent },
    ghost: { background: 'transparent', color: visual.ink, borderColor: 'transparent' },
    glass: { background: visual.surface, color: visual.ink, borderColor: visual.border },
  };
  const mergedStyle = {
    ...control, ...sizeStyles[size], ...variantStyles[variant],
    display: 'inline-flex' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 8, maxWidth: '100%',
    filter: !disabled && hover ? 'brightness(0.94)' : undefined,
    transform: !disabled && down && !reducedMotion ? 'scale(0.98)' : undefined,
    transition: reducedMotion ? 'none' : 'transform 120ms ease, filter 120ms ease, background-color 150ms ease',
    ...(toggle && isPressed ? { background: visual.selection, color: visual.selectedInk, borderColor: visual.accent } : {}),
    opacity: disabled ? 0.48 : 1, cursor: disabled ? 'not-allowed' : 'pointer', ...style,
  };
  return (
    <button
      {...buttonProps}
      ref={forwardedRef}
      type={type}
      disabled={disabled}
      aria-pressed={toggle ? isPressed : undefined}
      data-state={toggle ? (isPressed ? 'on' : 'off') : undefined}
      data-variant={variant}
      data-size={size}
      onClick={handleClick}
      onPointerDown={event => { onPointerDown?.(event); if (!event.defaultPrevented && !disabled && event.button === 0) setDown(true); }}
      onPointerUp={event => { onPointerUp?.(event); setDown(false); }}
      onPointerCancel={event => { onPointerCancel?.(event); setDown(false); }}
      onPointerEnter={event => { onPointerEnter?.(event); if (event.pointerType !== 'touch') setHover(true); }}
      onPointerLeave={event => { onPointerLeave?.(event); setHover(false); setDown(false); }}
      data-ui="button"
      style={mergedStyle}
    />
  );
});

Button.displayName = 'Button';
