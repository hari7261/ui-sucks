'use client';

import * as React from 'react';
import { control, visual } from '../../utils/visual';
import { useControllableState } from '../../utils/useControllableState';

export interface AccordionItem {
  value: string;
  title: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'> {
  /** Disable default appearance to supply your own styles. */
  unstyled?: boolean;
  items: readonly AccordionItem[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  multiple?: boolean;
  collapsible?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  triggerClassName?: string;
  panelClassName?: string;
}

/** Accordion with native buttons, stable IDs and optional arrow navigation. */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ items, value, defaultValue = [], onValueChange, multiple = false, collapsible = true,
    headingLevel = 3, triggerClassName, panelClassName, unstyled = false, style, ...props }, ref) => {
    const id = React.useId();
    const buttons = React.useRef(new Map<string, HTMLButtonElement>());
    const [selected, setSelected] = useControllableState<string[]>({
      value, defaultValue, onChange: onValueChange,
    });
    const valid = [...new Set(selected)].filter((key) => items.some((item) => item.value === key));
    const expanded = multiple ? valid : valid.slice(0, 1);
    const Heading = ('h' + headingLevel) as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

    function toggle(item: AccordionItem) {
      if (item.disabled) return;
      if (expanded.includes(item.value)) {
        if (collapsible || expanded.length > 1) {
          setSelected(expanded.filter((key) => key !== item.value));
        }
      } else {
        setSelected(multiple ? [...expanded, item.value] : [item.value]);
      }
    }

    function navigate(event: React.KeyboardEvent<HTMLButtonElement>, key: string) {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const enabled = items.filter((item) => !item.disabled);
      const index = enabled.findIndex((item) => item.value === key);
      if (index < 0 || enabled.length === 0) return;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1 :
        (index + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length;
      event.preventDefault();
      const target = enabled[next];
      if (target) buttons.current.get(target.value)?.focus();
    }

    return (
      <div {...props} ref={ref} data-ui="accordion" style={unstyled ? style : { fontFamily: visual.font, color: visual.ink, borderTop: "1px solid " + visual.border, ...style }}>
        {items.map((item) => {
          const open = expanded.includes(item.value);
          const key = encodeURIComponent(item.value);
          const triggerId = id + '-trigger-' + key;
          const panelId = id + '-panel-' + key;
          const locked = open && !collapsible && expanded.length === 1;
          return (
            <div key={item.value} data-state={open ? 'open' : 'closed'} style={unstyled ? undefined : { borderBottom: '1px solid ' + visual.border }}>
              <Heading style={unstyled ? undefined : { margin: 0 }}>
                <button
                  ref={(node) => {
                    if (node) buttons.current.set(item.value, node);
                    else buttons.current.delete(item.value);
                  }}
                  type="button"
                  id={triggerId}
                  className={triggerClassName}
                  style={unstyled ? undefined : { ...control, width: '100%', border: 0, borderRadius: 0, background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left', gap: 12, padding: '12px 0', opacity: item.disabled ? 0.5 : 1 }}
                  disabled={item.disabled}
                  aria-disabled={locked || undefined}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggle(item)}
                  onKeyDown={(event) => navigate(event, item.value)}
                >
                  {item.title}
                  {!unstyled && <span aria-hidden="true" style={{ color: visual.muted, fontSize: 19, lineHeight: 1 }}>{open ? '−' : '+'}</span>}
                </button>
              </Heading>
              <div
                id={panelId}
                role={items.length <= 6 ? 'region' : undefined}
                aria-labelledby={triggerId}
                hidden={!open}
                className={panelClassName}
                style={unstyled ? undefined : { padding: '0 0 14px', fontSize: 14, lineHeight: 1.65, color: visual.muted }}
              >
                {item.content}
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);
Accordion.displayName = 'Accordion';
