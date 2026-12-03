'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';

export interface DrawerProps {
  trigger: React.ReactNode;
  title: string;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: 'left' | 'right' | 'top' | 'bottom';
  closeLabel?: string;
  triggerClassName?: string;
  className?: string;
  closeClassName?: string;
}
export function Drawer({trigger, title, children, open, defaultOpen = false, onOpenChange,
  side = 'right', closeLabel = 'Close', triggerClassName, className, closeClassName}: DrawerProps) {
  const id = React.useId();
  const dialog = React.useRef<HTMLDialogElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useControllableState({value: open, defaultValue: defaultOpen, onChange: onOpenChange});
  React.useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (shown && !node.open) node.showModal();
    else if (!shown && node.open) { node.close(); button.current?.focus(); }
  }, [shown]);
  const horizontal = side === 'left' || side === 'right';
  const placement: React.CSSProperties = horizontal
    ? { top: 0, bottom: 0, [side]: 0, margin: 0, width: 'min(28rem, 100%)', height: '100%', maxHeight: '100%', maxWidth: '100%' }
    : { left: 0, right: 0, [side]: 0, margin: 0, width: '100%', maxWidth: '100%', maxHeight: '80vh' };
  return (
    <>
      <button type="button" ref={button} className={triggerClassName} aria-haspopup="dialog"
        aria-expanded={shown} aria-controls={id} onClick={() => setShown(true)}>{trigger}</button>
      <dialog ref={dialog} id={id} aria-labelledby={id + '-title'} className={className}
        data-ui="drawer" data-side={side} style={{...placement, boxSizing: 'border-box', overflow: 'auto'}}
        onCancel={event => { event.preventDefault(); setShown(false); }}
        onClose={() => { if (dialog.current && !dialog.current.open && shown) setShown(false); }}>
        <h2 id={id + '-title'}>{title}</h2>
        <button type="button" className={closeClassName} onClick={() => setShown(false)}>{closeLabel}</button>
        {children}
      </dialog>
    </>
  );
}
