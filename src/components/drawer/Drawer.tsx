'use client';
import * as React from 'react';
import { useLayerMotion } from '../../utils/motion';
import { control, surface, visual } from '../../utils/visual';
import { useControllableState } from '../../utils/useControllableState';

export interface DrawerProps {
  /** Disable default appearance to supply your own styles. */
  unstyled?: boolean;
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
  side = 'right', closeLabel = 'Close', triggerClassName, className, closeClassName, unstyled = false}: DrawerProps) {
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
  React.useEffect(() => {
    const node = dialog.current;
    if (!shown || !node) return;
    function handleOutside(event: PointerEvent) {
      if (event.target !== node || !node) return;
      const rect = node.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setShown(false);
    }
    node.addEventListener('pointerdown', handleOutside);
    return () => node.removeEventListener('pointerdown', handleOutside);
  }, [shown, setShown]);
  useLayerMotion(shown, dialog, !unstyled);
  const horizontal = side === 'left' || side === 'right';
  const placement: React.CSSProperties = horizontal
    ? { top: 0, bottom: 0, [side]: 0, margin: 0, width: 'min(28rem, 100%)', height: '100dvh', maxHeight: '100dvh', maxWidth: '100%' }
    : { left: 0, right: 0, [side]: 0, margin: 0, width: '100%', maxWidth: '100%', maxHeight: '85dvh' };
  return (
    <>
      <button type="button" ref={button} className={triggerClassName} style={unstyled ? undefined : control} aria-haspopup="dialog"
        aria-expanded={shown} aria-controls={id} onClick={() => setShown(true)}>{trigger}</button>
      <dialog ref={dialog} id={id} aria-labelledby={id + '-title'} className={className}
        data-ui="drawer" data-side={side} style={{...(unstyled ? {} : { ...surface, borderRadius: 0, padding: 'clamp(16px, 4vw, 24px)', boxShadow: visual.shadow }), ...placement, boxSizing: 'border-box', overflow: 'auto'}}
        onCancel={event => { event.preventDefault(); setShown(false); }}
        onClose={() => { if (dialog.current && !dialog.current.open && shown) setShown(false); }}>
        <div style={unstyled ? undefined : { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, paddingBottom: 16, marginBottom: 20, borderBottom: '1px solid ' + visual.border }}>
          <h2 id={id + '-title'} style={unstyled ? undefined : { margin: 0, fontSize: 18, fontWeight: 600 }}>{title}</h2>
          <button type="button" className={closeClassName} style={unstyled ? undefined : control} onClick={() => setShown(false)}>{closeLabel}</button>
        </div>
        {children}
      </dialog>
    </>
  );
}
