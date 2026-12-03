'use client';
import * as React from 'react';
import { useFloatingLayer } from '../../utils/useFloatingLayer';
import { useLayerMotion } from '../../utils/motion';
import { field, floating, optionAppearance, visual } from '../../utils/visual';
import { useControllableState } from '../../utils/useControllableState';
import { useOutsideDismiss } from '../../utils/useOutsideDismiss';

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface ComboboxProps {
  /** Disable default appearance to supply your own styles. */
  unstyled?: boolean;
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
  unstyled = false, emptyMessage = 'No matching options'}: ComboboxProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useControllableState({value, defaultValue, onChange: onValueChange});
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState<string | null>(null);
  const selectedLabel = options.find(o => o.value === selected)?.label ?? '';
  const matches = options.filter(o => o.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const enabled = matches.filter(o => !o.disabled);
  const activeOption = enabled.find(o => o.value === active);
  const shown = open && !disabled;
  const placement = useFloatingLayer(shown && !unstyled, input, list, true);
  useLayerMotion(shown, list, !unstyled);
  React.useEffect(() => {
    if (!shown || !active) return;
    const node = document.getElementById(id + '-option-' + encodeURIComponent(active));
    node?.scrollIntoView?.({ block: 'nearest' });
  }, [shown, active, id]);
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
    <div ref={root} className={className} data-ui="combobox" style={unstyled ? undefined : { position: "relative", display: "grid", gap: 6, fontFamily: visual.font, fontSize: 13, color: visual.ink }}>
      <label htmlFor={id} style={unstyled ? undefined : { fontWeight: 600 }}>{label}</label>
      <input
        ref={input} id={id} className={inputClassName} disabled={disabled}
        style={unstyled ? undefined : { ...field, opacity: disabled ? 0.5 : 1, borderColor: shown ? visual.accent : visual.border }}
        placeholder={placeholder} autoComplete="off" role="combobox"
        aria-autocomplete="list" aria-expanded={shown} aria-controls={id + '-list'}
        aria-activedescendant={shown && activeOption ? optionId(activeOption.value) : undefined}
        value={shown ? query : selectedLabel}
        onClick={() => { if (!shown) { setQuery(''); setOpen(true); } }}
        onBlur={event => { if (!root.current?.contains(event.relatedTarget)) dismiss(); }}
        onChange={event => { setQuery(event.target.value); setActive(null); setOpen(true); }}
        onKeyDown={navigate}
      />
      {name && <input type="hidden" name={name} value={selected} disabled={disabled} />}
      <div ref={list} id={id + '-list'} role="listbox" aria-label={label} hidden={!shown} className={listClassName} style={unstyled ? undefined : { ...floating, display: shown ? 'grid' : 'none', gap: 2, maxHeight: 240, overflowY: 'auto', position: 'absolute', zIndex: 20, top: '100%', width: '100%', ...placement }}>
        {matches.map(option => (
          <div key={option.value} id={optionId(option.value)} role="option" tabIndex={-1}
            aria-selected={selected === option.value} aria-disabled={option.disabled || undefined}
            className={optionClassName} style={unstyled ? undefined : optionAppearance(activeOption?.value === option.value || selected === option.value, option.disabled)} data-active={activeOption?.value === option.value ? '' : undefined}
            onMouseEnter={() => { if (!option.disabled) setActive(option.value); }}
            onMouseDown={event => event.preventDefault()}
            onClick={() => choose(option)}
            onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(option); } }}>
            {option.label}{!unstyled && selected === option.value && <span aria-hidden="true" style={{ float: 'right' }}>✓</span>}
          </div>
        ))}
        {shown && matches.length === 0 && <div role="status" style={unstyled ? undefined : { padding: '10px 12px', color: visual.muted, fontSize: 13 }}>{emptyMessage}</div>}
      </div>
    </div>
  );
}
