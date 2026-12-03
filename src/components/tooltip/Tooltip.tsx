'use client';
import * as React from 'react';

export interface TooltipProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  delay?: number;
}
export function Tooltip({trigger, content, className, triggerClassName, contentClassName,
  delay = 300}: TooltipProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovered = React.useRef(false);
  const focused = React.useRef(false);
  const dismissed = React.useRef(false);
  const clear = React.useCallback(() => { if (timer.current !== null) clearTimeout(timer.current); timer.current = null; }, []);
  React.useEffect(() => clear, [clear]);
  function show(wait: number) {
    clear();
    if (dismissed.current) return;
    if (wait <= 0) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), wait);
  }
  function hideIfInactive() {
    if (!hovered.current && !focused.current) {
      clear(); setOpen(false); dismissed.current = false;
    }
  }
  return (
    <span className={className} data-ui="tooltip"
      onMouseEnter={() => { hovered.current = true; show(delay); }}
      onMouseLeave={() => { hovered.current = false; hideIfInactive(); }}>
      <button type="button" className={triggerClassName} aria-describedby={id}
        onFocus={() => { focused.current = true; show(0); }}
        onBlur={() => { focused.current = false; hideIfInactive(); }}
        onKeyDown={event => { if (event.key === 'Escape' && open) { clear(); dismissed.current = true; setOpen(false); event.stopPropagation(); } }}>
        {trigger}
      </button>
      <span id={id} role="tooltip" hidden={!open} className={contentClassName}>{content}</span>
    </span>
  );
}
