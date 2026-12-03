'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { useOutsideDismiss } from '../../utils/useOutsideDismiss';
import { getFirstFocusableElement } from '../../utils/focus';

export interface PopoverProps {
  trigger: React.ReactNode;
  label: string;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
}
export function Popover({trigger, label, children, open, defaultOpen = false, onOpenChange,
  className, triggerClassName, contentClassName}: PopoverProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = useControllableState({value: open, defaultValue: defaultOpen, onChange: onOpenChange});
  const dismiss = React.useCallback(() => setShown(false), [setShown]);
  useOutsideDismiss(root, shown, dismiss);
  React.useEffect(() => {
    if (shown && panel.current) (getFirstFocusableElement(panel.current) ?? panel.current).focus();
  }, [shown]);
  function closeAndRestore() { setShown(false); button.current?.focus(); }
  return (
    <div ref={root} className={className} data-ui="popover">
      <button ref={button} type="button" className={triggerClassName} aria-haspopup="dialog"
        aria-expanded={shown} aria-controls={id} onClick={() => setShown(!shown)}
        onKeyDown={event => { if (shown && event.key === 'Escape') { event.preventDefault(); closeAndRestore(); } }}>
        {trigger}
      </button>
      <div id={id} ref={panel} role="dialog" aria-label={label} tabIndex={-1} hidden={!shown}
        className={contentClassName} onKeyDown={event => { if (event.key === 'Escape' && !event.defaultPrevented) { event.preventDefault(); event.stopPropagation(); closeAndRestore(); } }}>
        {children}
      </div>
    </div>
  );
}
