'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { useOutsideDismiss } from '../../utils/useOutsideDismiss';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface ComboboxProps {
  label: string;
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  name?: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  listClassName?: string;
  optionClassName?: string;
  emptyMessage?: string;
}
export function Combobox({label, options, value, defaultValue = '', onValueChange, disabled,
  name, placeholder, className, inputClassName, listClassName, optionClassName,
  emptyMessage = 'No matching options'}: ComboboxProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useControllableState({value, defaultValue, onChange: onValueChange});
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState<string | null>(null);
  const selectedLabel = options.find(o => o.value === selected)?.label ?? '';
  const matches = options.filter(o => o.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const enabled = matches.filter(o => !o.disabled);
  const activeOption = enabled.find(o => o.value === active);
  const shown = open && !disabled;
  const dismiss = React.useCallback(() => { setOpen(false); setActive(null); setQuery(''); }, []);
  useOutsideDismiss(root, shown, dismiss);
  function choose(option: ComboboxOption) {
    if (option.disabled || disabled) return;
    setSelected(option.value);
    dismiss();
    input.current?.focus();
  }
  function navigate(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && shown) { event.preventDefault(); dismiss(); return; }
    if (event.key === 'Tab') { dismiss(); return; }
    if (event.key === 'Enter' && shown && activeOption) {
      event.preventDefault(); choose(activeOption); return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setOpen(true);
    const index = enabled.findIndex(o => o.value === active);
    const next = index < 0 ? (event.key === 'ArrowDown' ? 0 : enabled.length - 1)
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length;
    setActive(enabled[next]?.value ?? null);
  }
  const optionId = (key: string) => id + '-option-' + encodeURIComponent(key);
  return (
    <div ref={root} className={className} data-ui="combobox">
      <label htmlFor={id}>{label}</label>
      <input
        ref={input} id={id} className={inputClassName} disabled={disabled}
        placeholder={placeholder} autoComplete="off" role="combobox"
        aria-autocomplete="list" aria-expanded={shown} aria-controls={id + '-list'}
        aria-activedescendant={shown && activeOption ? optionId(activeOption.value) : undefined}
        value={shown ? query : selectedLabel}
        onClick={() => { if (!shown) { setQuery(''); setOpen(true); } }}
        onChange={event => { setQuery(event.target.value); setActive(null); setOpen(true); }}
        onKeyDown={navigate}
      />
      {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}
      <div id={id + '-list'} role="listbox" aria-label={label} hidden={!shown} className={listClassName}>
        {matches.map(option => (
          <div key={option.value} id={optionId(option.value)} role="option" tabIndex={-1}
            aria-selected={selected === option.value} aria-disabled={option.disabled || undefined}
            className={optionClassName} data-active={activeOption?.value === option.value ? '' : undefined}
            onMouseDown={event => event.preventDefault()}
            onClick={() => choose(option)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(option); } }}>
            {option.label}
          </div>
        ))}
      </div>
      {shown && matches.length === 0 && <div role="status">{emptyMessage}</div>}
    </div>
  );
}
