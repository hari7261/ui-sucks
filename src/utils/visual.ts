import type * as React from 'react';
export const visual = {
  ink: 'var(--ui-text, #202124)',
  muted: 'var(--ui-muted, #5c6169)',
  border: 'var(--ui-border, #c9ccd1)',
  surface: 'var(--ui-surface, var(--ui-solid, #ffffff))',
  raised: 'var(--ui-subtle-surface, var(--ui-glass-strong, #f1f2f4))',
  accent: 'var(--ui-accent, #294fbd)',
  onAccent: 'var(--ui-on-accent, #ffffff)',
  selection: 'var(--ui-selection, #e8eefc)',
  selectedInk: 'var(--ui-selected-text, #2348a9)',
  radius: 'var(--ui-radius, 6px)',
  shadow: 'var(--ui-shadow, 0 3px 12px rgba(22, 28, 40, 0.12))',
  font: 'var(--ui-font, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif)',
};
export const control: React.CSSProperties = {
  boxSizing: 'border-box', fontFamily: visual.font, fontSize: 14, lineHeight: '20px',
  minHeight: 36, padding: '7px 12px', maxWidth: '100%', overflowWrap: 'anywhere', color: visual.ink, background: visual.surface,
  border: '1px solid ' + visual.border, borderRadius: visual.radius, fontWeight: 500, cursor: 'pointer',
};
export const field: React.CSSProperties = { ...control, width: '100%', fontWeight: 400, cursor: 'text' };
export const surface: React.CSSProperties = {
  boxSizing: 'border-box', fontFamily: visual.font, color: visual.ink,
  background: visual.surface, border: '1px solid ' + visual.border,
  borderRadius: visual.radius, fontSize: 14, lineHeight: 1.5,
};
export const floating: React.CSSProperties = { ...surface, boxShadow: visual.shadow, padding: 4 };
export function optionAppearance(active = false, disabled = false): React.CSSProperties {
  return {...control, width: '100%', border: '1px solid transparent', minHeight: 34,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, textAlign: 'left', background: active ? visual.selection : visual.surface,
    color: active ? visual.selectedInk : visual.ink, opacity: disabled ? 0.5 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer'};
}
