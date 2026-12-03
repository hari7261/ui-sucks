import * as React from 'react';

type Bounds = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom' | 'width' | 'height'>;
export function placeLayer(anchor: Bounds, viewport: Bounds, width: number, height: number, gap = 6, padding = 8) {
  const availableWidth = Math.max(0, viewport.width - padding * 2);
  const w = Math.min(width, availableWidth);
  const below = Math.max(0, viewport.bottom - padding - anchor.bottom - gap);
  const above = Math.max(0, anchor.top - gap - viewport.top - padding);
  const side = below < height && above > below ? 'top' : 'bottom';
  const maxHeight = side === 'top' ? above : below;
  const h = Math.min(height, maxHeight);
  return { side, left: Math.max(viewport.left + padding, Math.min(anchor.left, viewport.right - padding - w)),
    top: side === 'top' ? anchor.top - gap - h : anchor.bottom + gap,
    maxHeight, maxWidth: availableWidth };
}

/** Position in viewport coordinates, updating on resize, scrolling and content size changes. */
export function useFloatingLayer(open: boolean, anchor: React.RefObject<HTMLElement | null>, layer: React.RefObject<HTMLElement | null>, matchWidth = false, gap = 6) {
  const [style, setStyle] = React.useState<React.CSSProperties>({});
  React.useEffect(() => {
    if (!open || !anchor.current || !layer.current) return;
    const a = anchor.current;
    const l = layer.current;
    let frame = 0;
    function update() {
      const rect = a.getBoundingClientRect();
      const v = window.visualViewport;
      const left = v?.offsetLeft ?? 0, top = v?.offsetTop ?? 0;
      const width = v?.width ?? window.innerWidth, height = v?.height ?? window.innerHeight;
      const p = placeLayer(rect, { left, top, width, height, right: left + width, bottom: top + height },
        matchWidth ? rect.width : l.getBoundingClientRect().width,
        l.scrollHeight + Math.max(0, l.offsetHeight - l.clientHeight), gap);
      const next: React.CSSProperties = { position: 'fixed', left: p.left, top: p.top, bottom: 'auto', right: 'auto',
        maxHeight: p.maxHeight, maxWidth: p.maxWidth, minWidth: 0,
        ...(matchWidth ? { width: Math.min(rect.width, p.maxWidth) } : {}),
        overflowY: 'auto', overscrollBehavior: 'contain', transformOrigin: p.side === 'top' ? 'bottom left' : 'top left' };
      setStyle(prev => Object.keys(next).every(key => prev[key as keyof React.CSSProperties] === next[key as keyof React.CSSProperties]) ? prev : next);
    }
    function schedule() { window.cancelAnimationFrame(frame); frame = window.requestAnimationFrame(update); }
    update();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    observer?.observe(a); observer?.observe(l);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    window.visualViewport?.addEventListener('resize', schedule);
    window.visualViewport?.addEventListener('scroll', schedule);
    return () => {
      window.cancelAnimationFrame(frame); observer?.disconnect();
      window.removeEventListener('resize', schedule); window.removeEventListener('scroll', schedule, true);
      window.visualViewport?.removeEventListener('resize', schedule); window.visualViewport?.removeEventListener('scroll', schedule);
    };
  }, [open, anchor, layer, matchWidth, gap]);
  return style;
}
