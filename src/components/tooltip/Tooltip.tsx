'use client';
import * as React from 'react';
import { useFloatingLayer } from '../../utils/useFloatingLayer';
import { useLayerMotion } from '../../utils/motion';
import { control, visual } from '../../utils/visual';

export interface TooltipProps {
  /** Disable default appearance to supply your own styles. */
  unstyled?: boolean;
  trigger: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  delay?: number;
}
export function Tooltip({trigger, content, className, triggerClassName, contentClassName,
  unstyled = false, delay = 300}: TooltipProps) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  const button = React.useRef<HTMLButtonElement>(null);
  const tip = React.useRef<HTMLSpanElement>(null);
  const placement = useFloatingLayer(open && !unstyled, button, tip);
  useLayerMotion(open, tip, !unstyled);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovered = React.useRef(false);
  const focused = React.useRef(false);
  const dismissed = React.useRef(false);
  const clear = React.useCallback(() => { if (timer.current !== null) clearTimeout(timer.current); timer.current = null; }, []);
  React.useEffect(() => clear, [clear]);
  React.useEffect(() => {
    if (!open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        clear(); dismissed.current = true; setOpen(false);
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, clear]);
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
    <span className={className} data-ui="tooltip" style={unstyled ? undefined : { position: "relative", display: "inline-flex", alignItems: "center" }}
      onMouseEnter={() => { hovered.current = true; show(delay); }}
      onMouseLeave={() => { hovered.current = false; hideIfInactive(); }}>
      <button ref={button} type="button" className={triggerClassName} aria-describedby={id} style={unstyled ? undefined : control}
        onFocus={() => { focused.current = true; show(0); }}
        onBlur={() => { focused.current = false; hideIfInactive(); }}>
        {trigger}
      </button>
      <span ref={tip} id={id} role="tooltip" hidden={!open} className={contentClassName} style={unstyled ? undefined : { display: open ? 'block' : 'none', position: 'absolute', top: '100%', left: 0, zIndex: 30, width: 'max-content', maxWidth: 'min(250px, 80vw)', padding: '7px 10px', background: 'var(--ui-tooltip-bg, #292d34)', color: 'var(--ui-tooltip-text, #fff)', fontFamily: visual.font, fontSize: 12, lineHeight: 1.5, borderRadius: 4, pointerEvents: 'none', ...placement }}>{content}</span>
    </span>
  );
}
