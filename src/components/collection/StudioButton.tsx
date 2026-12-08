import * as React from 'react';

export const studioButtonVariants = ["keyboard","inset","3d-pill","press-panel","3d-push","rubber","editorial","arrow-shift","overline","caps-stretch","underline-center","text-slide","offset-border","corner-accent","dashed-box","split-border","border-draw","outline-pop","cut-corner","circle-action","soft-pill","sharp-corner","blob-morph","glass","bottom-fill","left-sweep","diagonal-slash","double-fill","liquid-fill","shimmer","gradient-shift","magnetic-lift","icon-reveal","split-reveal","corner-expand"] as const;
export type StudioButtonVariant = (typeof studioButtonVariants)[number];
export interface StudioButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: StudioButtonVariant;
}
export const StudioButton = React.forwardRef<HTMLButtonElement, StudioButtonProps>(
  function StudioButton({ variant = 'keyboard', className, children, type = 'button', ...props }, ref) {
    return (
      <button {...props} ref={ref} type={type} data-variant={variant}
        className={['us', 'us-studio-button', className].filter(Boolean).join(' ')}>
        <span className="us-studio-label">{children}</span>
        {['arrow-shift', 'icon-reveal'].includes(variant) && <span aria-hidden="true" className="us-studio-arrow">→</span>}
      </button>
    );
  },
);
