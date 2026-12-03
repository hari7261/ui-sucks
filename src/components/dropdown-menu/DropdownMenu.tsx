'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { useOutsideDismiss } from '../../utils/useOutsideDismiss';

export interface DropdownMenuItem {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: readonly DropdownMenuItem[];
  onSelect: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  itemClassName?: string;
}
export function DropdownMenu({trigger, items, onSelect, open, defaultOpen = false, onOpenChange,
  className, triggerClassName, menuClassName, itemClassName}: DropdownMenuProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  const refs = React.useRef(new Map<string, HTMLButtonElement>());
  const direction = React.useRef<'first' | 'last'>('first');
  const [shown, setShown] = useControllableState({value: open, defaultValue: defaultOpen, onChange: onOpenChange});
  const dismiss = React.useCallback(() => setShown(false), [setShown]);
  useOutsideDismiss(root, shown, dismiss);
  React.useEffect(() => {
    if (!shown) return;
    const buttons = Array.from(refs.current.values()).filter(node => !node.disabled);
    (direction.current === 'last' ? buttons[buttons.length - 1] : buttons[0])?.focus();
    if (!buttons.length) menu.current?.focus();
  }, [shown]);
  function closeAndRestore() { setShown(false); button.current?.focus(); }
  function handleKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeAndRestore(); return; }
    if (event.key === 'Tab') return;
    const enabled = items.filter(item => !item.disabled);
    if (!enabled.length) return;
    const index = enabled.findIndex(item => refs.current.get(item.value) === document.activeElement);
    let next = -1;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = enabled.length - 1;
    else if (event.key === 'ArrowDown') next = (index + 1) % enabled.length;
    else if (event.key === 'ArrowUp') next = index < 0 ? enabled.length - 1 : (index - 1 + enabled.length) % enabled.length;
    else if (event.key.length === 1 && /\S/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
      for (let offset = 1; offset <= enabled.length; offset++) {
        const candidate = (index + offset) % enabled.length;
        if (enabled[candidate]?.label.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase())) { next = candidate; break; }
      }
    }
    const target = enabled[next];
    if (target) { event.preventDefault(); refs.current.get(target.value)?.focus(); }
  }
  return (
    <div ref={root} className={className} data-ui="dropdown-menu">
      <button ref={button} type="button" id={id + '-trigger'} className={triggerClassName}
        aria-haspopup="menu" aria-expanded={shown} aria-controls={id}
        onClick={() => { direction.current = 'first'; setShown(!shown); }}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault(); direction.current = event.key === 'ArrowUp' ? 'last' : 'first'; setShown(true);
          }
        }}>{trigger}</button>
      <div ref={menu} id={id} role="menu" aria-labelledby={id + '-trigger'} tabIndex={-1}
        hidden={!shown} className={menuClassName} onKeyDown={handleKeys}>
        {items.map(item => (
          <button type="button" role="menuitem" tabIndex={-1} disabled={item.disabled}
            key={item.value} className={itemClassName}
            ref={node => { if (node) refs.current.set(item.value, node); else refs.current.delete(item.value); }}
            onClick={() => { if (!item.disabled) { closeAndRestore(); onSelect(item.value); } }}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
