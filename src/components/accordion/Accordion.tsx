'use client';

import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';

export interface AccordionItem {
  value: string;
  title: React.ReactNode;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'defaultValue' | 'onChange'> {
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

/** Unstyled accordion with native buttons, stable IDs and optional arrow navigation. */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  ({ items, value, defaultValue = [], onValueChange, multiple = false, collapsible = true,
    headingLevel = 3, triggerClassName, panelClassName, ...props }, ref) => {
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
      <div {...props} ref={ref} data-ui="accordion">
        {items.map((item) => {
          const open = expanded.includes(item.value);
          const key = encodeURIComponent(item.value);
          const triggerId = id + '-trigger-' + key;
          const panelId = id + '-panel-' + key;
          const locked = open && !collapsible && expanded.length === 1;
          return (
            <div key={item.value} data-state={open ? 'open' : 'closed'}>
              <Heading>
                <button
                  ref={(node) => {
                    if (node) buttons.current.set(item.value, node);
                    else buttons.current.delete(item.value);
                  }}
                  type="button"
                  id={triggerId}
                  className={triggerClassName}
                  disabled={item.disabled}
                  aria-disabled={locked || undefined}
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => toggle(item)}
                  onKeyDown={(event) => navigate(event, item.value)}
                >
                  {item.title}
                </button>
              </Heading>
              <div
                id={panelId}
                role={items.length <= 6 ? 'region' : undefined}
                aria-labelledby={triggerId}
                hidden={!open}
                className={panelClassName}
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
