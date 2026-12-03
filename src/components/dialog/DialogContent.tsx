import * as React from 'react';
import { useLayerMotion } from '../../utils/motion';

import { composeRefs } from '../../utils/composeRefs';
import { getFirstFocusableElement, getFocusableElements } from '../../utils/focus';
import { useDialogContext } from './dialog.context';
import { DialogPortal } from './DialogPortal';
import { surface, visual } from '../../utils/visual';
import type { DialogContentProps } from './dialog.types';

const useClientLayoutEffect = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>((props, forwardedRef) => {
  const {
    forceMount = false,
    trapFocus = true,
    restoreFocus = true,
    dismissible = true,
    closeOnInteractOutside = true,
    portalled = false,
    container,
    onEscapeKeyDown,
    onInteractOutside,
    onKeyDown,
    hidden,
    role = 'dialog',
    tabIndex = -1,
    style,
    ...contentProps
  } = props;
  const {
    open,
    setOpen,
    modal,
    contentId,
    titleId,
    descriptionId,
    triggerRef,
    contentRef,
    hasTitle,
    hasDescription,
  } = useDialogContext('DialogContent');
  const localRef = React.useRef<HTMLDivElement | null>(null);
  useLayerMotion(open, localRef);

  useClientLayoutEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const node = localRef.current;
    if (!node) return;
    const previousActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Focus before paint; a deferred frame can lose the first Escape keystroke.
    (getFirstFocusableElement(node) ?? node).focus({ preventScroll: true });

    return () => {
      if (restoreFocus) {
        const target = previousActiveElement?.isConnected ? previousActiveElement : triggerRef.current;
        target?.focus({ preventScroll: true });
      }
    };
  }, [open, restoreFocus, triggerRef]);

  useClientLayoutEffect(() => {
    if (!open || !modal || !dismissible || typeof document === 'undefined') return;
    const handleOutsideEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const node = localRef.current;
      if (!node || !(event.target instanceof Node) || node.contains(event.target)) return;
      // Do not steal Escape from a different active dialog.
      if (event.target instanceof Element && event.target.closest('[role="dialog"], dialog[open]')) return;
      onEscapeKeyDown?.(event);
      if (!event.defaultPrevented) {
        event.preventDefault();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleOutsideEscape);
    return () => document.removeEventListener('keydown', handleOutsideEscape);
  }, [open, modal, dismissible, onEscapeKeyDown, setOpen]);

  React.useEffect(() => {
    if (!open || !modal || typeof document === 'undefined') {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [modal, open]);

  React.useEffect(() => {
    if (!open || !dismissible || typeof document === 'undefined') {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const node = localRef.current;
      const target = event.target as Node | null;

      if (!node || !target || node.contains(target) || triggerRef.current?.contains(target)) {
        return;
      }

      onInteractOutside?.(event);

      if (!event.defaultPrevented && closeOnInteractOutside) {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [closeOnInteractOutside, dismissible, onInteractOutside, open, setOpen, triggerRef]);

  const handleKeyDown = React.useCallback<React.KeyboardEventHandler<HTMLDivElement>>(
    (event) => {
      onKeyDown?.(event);

      if (event.defaultPrevented) {
        return;
      }

      if (event.key === 'Escape' && dismissible) {
        onEscapeKeyDown?.(event.nativeEvent);

        if (!event.nativeEvent.defaultPrevented) {
          event.preventDefault();
          setOpen(false);
        }

        return;
      }

      if (event.key !== 'Tab' || !trapFocus) {
        return;
      }

      const node = localRef.current;

      if (!node) {
        return;
      }

      const focusableElements = getFocusableElements(node);

      if (focusableElements.length === 0) {
        event.preventDefault();
        node.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;

      if (event.shiftKey) {
        if (activeElement === firstElement || activeElement === node) {
          event.preventDefault();
          lastElement?.focus();
        }

        return;
      }

      if (activeElement === lastElement) {
        event.preventDefault();
        firstElement?.focus();
      }
    },
    [dismissible, onEscapeKeyDown, onKeyDown, setOpen, trapFocus],
  );

  if (!open && !forceMount) {
    return null;
  }

  const content = (
    <div
      {...contentProps}
      id={contentId}
      ref={composeRefs(forwardedRef, contentRef, localRef)}
      role={role}
      tabIndex={tabIndex}
      hidden={hidden ?? !open}
      aria-modal={modal || undefined}
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      data-state={open ? 'open' : 'closed'}
      onKeyDown={handleKeyDown}
      data-ui="dialog-content"
      style={{ ...surface, padding: 20, boxShadow: visual.shadow,
        ...(modal && portalled ? { position: 'fixed', zIndex: 100, top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 'min(420px, calc(100vw - 32px))', maxHeight: 'calc(100dvh - 32px)', overflow: 'auto' } : {}),
        ...style }}
    />
  );

  if (portalled) {
    return (
      <DialogPortal container={container} forceMount={forceMount}>
        {open && modal && <div aria-hidden="true" data-ui="dialog-backdrop" style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'var(--ui-backdrop, rgba(20, 24, 32, .42))' }} />}
        {content}
      </DialogPortal>
    );
  }

  return content;
});

DialogContent.displayName = 'DialogContent';
