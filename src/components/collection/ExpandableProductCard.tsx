'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { Frame, cx } from './shared';
import type { Appearance } from './shared';

export interface ProductSpecification {
  label: string;
  value: React.ReactNode;
  unit?: string;
}

export interface ExpandableProductCardProps extends Appearance {
  title: string;
  badge?: string;
  icon?: React.ReactNode;
  image?: { src: string; alt: string; caption?: string };
  heading: string;
  description: React.ReactNode;
  metadata?: ProductSpecification[];
  specifications: ProductSpecification[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const ExpandableProductCard = React.forwardRef<HTMLDivElement, ExpandableProductCardProps>(
  function ExpandableProductCard(
    { title, badge, icon = '⛭', image, heading, description, metadata = [], specifications,
      open, defaultOpen = false, onOpenChange, className, style },
    ref,
  ) {
    const [expanded, setExpanded] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
    const id = React.useId();
    const trigger = React.useRef<HTMLButtonElement>(null);
    const region = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
      if (!expanded && region.current?.contains(document.activeElement)) trigger.current?.focus();
    }, [expanded]);

    function details(items: ProductSpecification[], className: string) {
      return (
        <dl className={className}>
          {items.map((item, index) => (
            <div key={index}>
              <dt>{item.label}</dt>
              <dd>{item.value}{item.unit && <small> {item.unit}</small>}</dd>
            </div>
          ))}
        </dl>
      );
    }

    return (
      <Frame ref={ref} className={cx('us-product-card', className)} style={style}>
        <button ref={trigger} id={id + '-trigger'} type="button" className="us-product-trigger"
          aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          <span className="us-product-title">
            <span aria-hidden="true" className="us-product-icon">{icon}</span>
            <strong>{title}</strong>
            {badge && <span className="us-product-badge">{badge}</span>}
          </span>
          <span aria-hidden="true" className="us-product-toggle">{expanded ? '−' : '+'}</span>
        </button>
        <div ref={region} id={id} role="region" aria-labelledby={id + '-trigger'}
          aria-hidden={!expanded} className="us-product-expand" data-open={expanded}>
          <div className="us-product-clip">
            <div className="us-product-content" data-media={Boolean(image || metadata.length)}>
              {(image || metadata.length > 0) && (
                <div className="us-product-media">
                  {image && <figure><img src={image.src} alt={image.alt} loading="lazy" />
                    {image.caption && <figcaption>{image.caption}</figcaption>}</figure>}
                  {metadata.length > 0 && details(metadata, 'us-product-meta')}
                </div>
              )}
              <div className="us-product-info">
                <h3>{heading}</h3>
                <div className="us-product-description">{description}</div>
                {details(specifications, 'us-product-specs')}
              </div>
            </div>
          </div>
        </div>
      </Frame>
    );
  },
);
