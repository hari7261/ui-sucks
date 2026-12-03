import * as React from 'react';

export function useReducedMotion() {
  const [reduced, setReduced] = React.useState(true);
  React.useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    update();
    preference.addEventListener?.('change', update);
    return () => preference.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** Entry feedback uses the native animation API; no animation dependency or global stylesheet. */
export function useLayerMotion(open: boolean, ref: React.RefObject<HTMLElement | null>, enabled = true) {
  const reduced = useReducedMotion();
  React.useEffect(() => {
    const node = ref.current;
    if (!open || !enabled || reduced || !node?.animate) return;
    const animation = node.animate([{ opacity: 0, scale: '0.98' }, { opacity: 1, scale: '1' }],
      { duration: 140, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
    return () => animation.cancel();
  }, [open, ref, enabled, reduced]);
}
