import * as React from 'react';

export function useOutsideDismiss(
  root: React.RefObject<HTMLDivElement | null>,
  open: boolean,
  onDismiss: () => void,
) {
  React.useEffect(() => {
    if (!open) return;
    let dismissed = false;
    function handle(event: Event) {
      if (root.current && event.target instanceof Node && !root.current.contains(event.target)) {
        if (!dismissed) { dismissed = true; onDismiss(); }
      }
    }
    document.addEventListener('pointerdown', handle);
    document.addEventListener('focusin', handle);
    return () => {
      document.removeEventListener('pointerdown', handle);
      document.removeEventListener('focusin', handle);
    };
  }, [root, open, onDismiss]);
}
