'use client';
import * as React from 'react';
import { useFloatingLayer } from '../../utils/useFloatingLayer';
import { useLayerMotion } from '../../utils/motion';
import { control, floating } from '../../utils/visual';
import { useControllableState } from '../../utils/useControllableState';
import { useOutsideDismiss } from '../../utils/useOutsideDismiss';
import { getFirstFocusableElement } from '../../utils/focus';

export interface PopoverProps {
  /** Disable default appearance to supply your own styles. */
  unstyled?: boolean;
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
  className, triggerClassName, contentClassName, unstyled = false}: PopoverProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const [shown, setShown] = useControllableState({value: open, defaultValue: defaultOpen, onChange: onOpenChange});
  const placement = useFloatingLayer(shown && !unstyled, button, panel);
  useLayerMotion(shown, panel, !unstyled);
  const dismiss = React.useCallback(() => setShown(false), [setShown]);
  useOutsideDismiss(root, shown, dismiss);
  React.useEffect(() => {
    if (shown && panel.current) (getFirstFocusableElement(panel.current) ?? panel.current).focus();
  }, [shown]);
  const closeAndRestore = React.useCallback(() => { setShown(false); button.current?.focus(); }, [setShown]);
  React.useEffect(() => {
    if (!shown) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && event.target instanceof Node && root.current?.contains(event.target)) {
        event.preventDefault();
        closeAndRestore();
      }
    }
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [shown, closeAndRestore]);
  return (
    <div ref={root} className={className} data-ui="popover" onBlur={event => { if (!root.current?.contains(event.relatedTarget)) dismiss(); }} style={unstyled ? undefined : { position: "relative", width: "fit-content", maxWidth: "100%" }}>
      <button ref={button} type="button" className={triggerClassName} style={unstyled ? undefined : control} aria-haspopup="dialog"
        aria-expanded={shown} aria-controls={id} onClick={() => setShown(!shown)}>
        {trigger}
      </button>
      <div id={id} ref={panel} role="dialog" aria-label={label} tabIndex={-1} hidden={!shown}
        className={contentClassName} style={unstyled ? undefined : { ...floating, display: shown ? 'block' : 'none', position: 'absolute', zIndex: 30, top: 'calc(100% + 5px)', left: 0, width: 'max-content', minWidth: 180, maxWidth: 'min(320px, 80vw)', padding: 14, ...placement }}>
        {children}
      </div>
    </div>
  );
}
