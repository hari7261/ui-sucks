'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { Action, Frame, clamp } from './shared';
import type { Appearance, Choice, ValueProps } from './shared';
export interface SegmentedControlProps extends Appearance, ValueProps<string> {
  label: string;
  options: Choice[];
  name?: string;
  disabled?: boolean;
}
export const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    {
      label,
      options,
      value,
      defaultValue = '',
      onValueChange,
      name,
      disabled,
      ...appearance
    }: SegmentedControlProps,
    ref,
  ) {
    const [selected, setSelected] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });
    const id = React.useId();
    return (
      <Frame ref={ref} {...appearance}>
        <fieldset className="us-reset">
          <legend className="us-sr">{label}</legend>
          <div className="us-segmented">
            {options.map((option) => (
              <label key={option.value} data-selected={selected === option.value}>
                <input
                  type="radio"
                  name={name || id}
                  value={option.value}
                  checked={selected === option.value}
                  disabled={disabled || option.disabled}
                  onChange={() => setSelected(option.value)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </Frame>
    );
  },
);
export interface StepperProps extends Appearance {
  steps: string[];
  current: number;
  onStepChange?: (step: number) => void;
  label?: string;
}
export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  { steps, current, onStepChange, label = 'Progress', ...appearance }: StepperProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance}>
      <ol className="us-stepper" aria-label={label}>
        {steps.map((step, index) => (
          <li key={step} aria-current={index === current ? 'step' : undefined}>
            <button
              type="button"
              disabled={!onStepChange || index > current}
              onClick={() => onStepChange?.(index)}
            >
              <span className="us-step-number">
                {index < current ? '✓' : String(index + 1).padStart(2, '0')}
              </span>
              <span>{step}</span>
            </button>
          </li>
        ))}
      </ol>
    </Frame>
  );
});
export interface PageNavigatorProps extends Appearance, ValueProps<number> {
  totalPages: number;
  label?: string;
}
export const PageNavigator = React.forwardRef<HTMLDivElement, PageNavigatorProps>(
  function PageNavigator(
    {
      totalPages,
      value,
      defaultValue = 1,
      onValueChange,
      label = 'Pagination',
      ...appearance
    }: PageNavigatorProps,
    ref,
  ) {
    const [page, setPage] = useControllableState({ value, defaultValue, onChange: onValueChange });
    const total = Math.max(1, Math.floor(totalPages));
    const current = clamp(page, 1, total);
    return (
      <Frame ref={ref} {...appearance}>
        <nav className="us-row us-between" aria-label={label}>
          <Action disabled={current <= 1} onClick={() => setPage(current - 1)}>
            ← Previous
          </Action>
          <span className="us-small" aria-live="polite">
            {current} / {total}
          </span>
          <Action disabled={current >= total} onClick={() => setPage(current + 1)}>
            Next →
          </Action>
        </nav>
      </Frame>
    );
  },
);
export interface TableOfContentsProps extends Appearance {
  items: { id: string; label: string }[];
  activeId?: string;
  label?: string;
}
export const TableOfContents = React.forwardRef<HTMLDivElement, TableOfContentsProps>(
  function TableOfContents(
    { items, activeId, label = 'On this page', ...appearance }: TableOfContentsProps,
    ref,
  ) {
    const [observed, setObserved] = React.useState('');
    React.useEffect(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.find((e) => e.isIntersecting);
          if (visible) setObserved(visible.target.id);
        },
        { rootMargin: '-10% 0px -60% 0px' },
      );
      items.forEach((item) => {
        const node = document.getElementById(item.id);
        if (node) observer.observe(node);
      });
      return () => observer.disconnect();
    }, [items]);
    return (
      <Frame ref={ref} {...appearance}>
        <nav aria-label={label} className="us-toc">
          <span className="us-label">{label}</span>
          {items.map((item) => (
            <a
              key={item.id}
              href={'#' + item.id}
              aria-current={(activeId ?? observed) === item.id ? 'location' : undefined}
              onClick={(e) => {
                const target = document.getElementById(item.id);
                if (target) {
                  e.preventDefault();
                  target.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'instant'
                      : 'smooth',
                  });
                  target.setAttribute('tabindex', '-1');
                  target.focus({ preventScroll: true });
                  setObserved(item.id);
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </Frame>
    );
  },
);
export interface Command {
  id: string;
  label: string;
  description?: string;
  shortcut?: string;
  onSelect: () => void;
  disabled?: boolean;
}
export interface CommandPaletteProps extends Appearance {
  commands: Command[];
  triggerLabel?: string;
  label?: string;
}
export const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(
    {
      commands,
      triggerLabel = 'Open commands',
      label = 'Command menu',
      ...appearance
    }: CommandPaletteProps,
    ref,
  ) {
    const dialog = React.useRef<HTMLDialogElement>(null);
    const trigger = React.useRef<HTMLButtonElement>(null);
    const input = React.useRef<HTMLInputElement>(null);
    const [query, setQuery] = React.useState('');
    const [active, setActive] = React.useState(0);
    const id = React.useId();
    const matches = commands.filter((c) =>
      (c.label + ' ' + (c.description || '')).toLowerCase().includes(query.toLowerCase()),
    );
    const enabled = matches.filter((c) => !c.disabled);
    const close = () => {
      dialog.current?.close();
      trigger.current?.focus();
    };
    return (
      <Frame ref={ref} {...appearance}>
        <button
          className="us-button us-command-trigger"
          ref={trigger}
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setQuery('');
            setActive(0);
            dialog.current?.showModal();
            input.current?.focus();
          }}
        >
          {triggerLabel}
          <kbd aria-hidden="true">↵</kbd>
        </button>
        <dialog
          ref={dialog}
          className="us us-command"
          aria-label={label}
          onClose={() => trigger.current?.focus()}
        >
          <div className="us-row">
            <input
              ref={input}
              className="us-input"
              role="combobox"
              aria-label="Search commands"
              aria-expanded="true"
              aria-controls={id}
              aria-autocomplete="list"
              aria-activedescendant={enabled[active] ? id + '-' + enabled[active]?.id : undefined}
              placeholder="What would you like to do?"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActive((i) =>
                    enabled.length
                      ? (i + (e.key === 'ArrowDown' ? 1 : -1) + enabled.length) % enabled.length
                      : 0,
                  );
                }
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const command = enabled[active];
                  if (command) {
                    close();
                    command.onSelect();
                  }
                }
              }}
            />
            <Action onClick={close}>
              Close
            </Action>
          </div>
          <div id={id} role="listbox" aria-label="Commands" className="us-command-results">
            {matches.map((c) => (
              <button
                key={c.id}
                id={id + '-' + c.id}
                type="button"
                role="option"
                aria-selected={enabled[active]?.id === c.id}
                aria-disabled={c.disabled}
                disabled={c.disabled}
                tabIndex={-1}
                onMouseMove={() => {
                  const index = enabled.indexOf(c);
                  if (index >= 0) setActive(index);
                }}
                onClick={() => {
                  close();
                  c.onSelect();
                }}
              >
                <span>
                  <strong>{c.label}</strong>
                  {c.description && <small>{c.description}</small>}
                </span>
                {c.shortcut && <kbd>{c.shortcut}</kbd>}
              </button>
            ))}
            {matches.length === 0 && (
              <p className="us-muted">No commands found. Try another search.</p>
            )}
          </div>
          <div className="us-command-footer">
            ↑ ↓ Navigate <span>↵ Select · Esc Close</span>
          </div>
        </dialog>
      </Frame>
    );
  },
);
