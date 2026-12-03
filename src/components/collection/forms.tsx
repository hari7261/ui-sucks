'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { Action, Frame, FieldLabel, clamp, cx } from './shared';
import type { Appearance, ValueProps } from './shared';
export interface SearchFieldProps extends Appearance, ValueProps<string> {
  label: string;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
}
export const SearchField = React.forwardRef<HTMLDivElement, SearchFieldProps>(function SearchField(
  {
    label,
    value,
    defaultValue = '',
    onValueChange,
    placeholder = 'Search…',
    disabled,
    name,
    ...appearance
  }: SearchFieldProps,
  ref,
) {
  const inputId = React.useId();
  const [text, setText] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <Frame ref={ref} {...appearance}>
      <FieldLabel htmlFor={inputId} label={label}>
        <span className="us-input-wrap">
          <span aria-hidden="true">⌕</span>
          <input
            id={inputId}
            ref={input}
            type="search"
            name={name}
            disabled={disabled}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={placeholder}
          />
          {text && (
            <Action
              disabled={disabled}
              aria-label="Clear search"
              onClick={(e) => {
                e.preventDefault();
                setText('');
                input.current?.focus();
              }}
            >
              ×
            </Action>
          )}
        </span>
      </FieldLabel>
    </Frame>
  );
});
export interface PasswordFieldProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  label: string;
  hint?: string;
}
export const PasswordField = React.forwardRef<HTMLDivElement, PasswordFieldProps>(
  function PasswordField({ label, hint, className, ...props }: PasswordFieldProps, ref) {
    const inputId = React.useId();
    const [visible, setVisible] = React.useState(false);
    return (
      <Frame ref={ref} className={className}>
        <FieldLabel htmlFor={props.id ?? inputId} label={label} {...(hint ? { hint } : {})}>
          <span className="us-input-wrap">
            <input
              {...props}
              id={props.id ?? inputId}
              aria-describedby={hint ? (props.id ?? inputId) + '-hint' : props['aria-describedby']}
              type={visible ? 'text' : 'password'}
            />
            <Action
              disabled={props.disabled}
              aria-label={visible ? 'Hide password' : 'Show password'}
              aria-pressed={visible}
              onClick={(e) => {
                e.preventDefault();
                setVisible(!visible);
              }}
            >
              {visible ? 'Hide' : 'Show'}
            </Action>
          </span>
        </FieldLabel>
      </Frame>
    );
  },
);
export interface NumberFieldProps extends Appearance, ValueProps<number> {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  name?: string;
}
export const NumberField = React.forwardRef<HTMLDivElement, NumberFieldProps>(function NumberField(
  {
    label,
    value,
    defaultValue = 0,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    disabled,
    name,
    ...appearance
  }: NumberFieldProps,
  ref,
) {
  const inputId = React.useId();
  const [number, setNumber] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const current = clamp(number, min, max);
  const update = (n: number) => setNumber(clamp(Number(n.toFixed(10)), min, max));
  return (
    <Frame ref={ref} {...appearance}>
      <FieldLabel htmlFor={inputId} label={label}>
        <span className="us-input-wrap">
          <Action
            aria-label={'Decrease ' + label}
            disabled={disabled || current <= min}
            onClick={(e) => {
              e.preventDefault();
              update(current - step);
            }}
          >
            −
          </Action>
          <input
            id={inputId}
            type="number"
            name={name}
            value={current}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => {
              if (Number.isFinite(e.target.valueAsNumber)) update(e.target.valueAsNumber);
            }}
          />
          <Action
            aria-label={'Increase ' + label}
            disabled={disabled || current >= max}
            onClick={(e) => {
              e.preventDefault();
              update(current + step);
            }}
          >
            +
          </Action>
        </span>
      </FieldLabel>
    </Frame>
  );
});
export interface SliderProps extends NumberFieldProps {
  unit?: string;
}
export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    label,
    value,
    defaultValue = 50,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    disabled,
    name,
    unit = '',
    ...appearance
  }: SliderProps,
  ref,
) {
  const inputId = React.useId();
  const [number, setNumber] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  return (
    <Frame ref={ref} {...appearance}>
      <FieldLabel htmlFor={inputId} label={label}>
        <span className="us-row us-between">
          <span className="us-muted">
            {min}
            {unit}
          </span>
          <output>
            {clamp(number, min, max)}
            {unit}
          </output>
        </span>
        <input
          id={inputId}
          type="range"
          name={name}
          value={clamp(number, min, max)}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          onChange={(e) => setNumber(e.target.valueAsNumber)}
        />
      </FieldLabel>
    </Frame>
  );
});
export interface RatingProps extends Appearance, ValueProps<number> {
  label: string;
  max?: number;
  disabled?: boolean;
  name?: string;
}
export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    label,
    value,
    defaultValue = 0,
    onValueChange,
    max = 5,
    disabled,
    name,
    ...appearance
  }: RatingProps,
  ref,
) {
  const [rating, setRating] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const id = React.useId();
  return (
    <Frame ref={ref} {...appearance}>
      <fieldset className="us-reset">
        <legend className="us-label">{label}</legend>
        <div className="us-row us-rating">
          {Array.from({ length: clamp(Math.floor(max), 1, 10) }, (_, i) => (
            <label key={i} className="us-rating-option">
              <input
                type="radio"
                name={name || id}
                value={i + 1}
                checked={rating === i + 1}
                disabled={disabled}
                onChange={() => setRating(i + 1)}
              />
              <span aria-hidden="true">{i < rating ? '★' : '☆'}</span>
              <span className="us-sr">
                {i + 1} of {max}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </Frame>
  );
});
export interface TagInputProps extends Appearance, ValueProps<string[]> {
  label: string;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  name?: string;
}
export const TagInput = React.forwardRef<HTMLDivElement, TagInputProps>(function TagInput(
  {
    label,
    value,
    defaultValue = [],
    onValueChange,
    placeholder = 'Type and press Enter',
    maxTags = 10,
    disabled,
    name,
    ...appearance
  }: TagInputProps,
  ref,
) {
  const [tags, setTags] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const [draft, setDraft] = React.useState('');
  const id = React.useId();
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <Frame ref={ref} {...appearance}>
      <label className="us-label" htmlFor={id}>
        {label}
      </label>
      <div className="us-tags">
        {tags.map((tag) => (
          <span className="us-chip" key={tag}>
            {tag}
            <Action
              disabled={disabled}
              aria-label={'Remove ' + tag}
              onClick={() => {
                setTags(tags.filter((t) => t !== tag));
                input.current?.focus();
              }}
            >
              ×
            </Action>
            {name && <input type="hidden" name={name} value={tag} />}
          </span>
        ))}
        <input
          id={id}
          ref={input}
          disabled={disabled || tags.length >= maxTags}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              const tag = draft.trim();
              if (tag && !tags.includes(tag) && tags.length < maxTags) {
                setTags([...tags, tag]);
                setDraft('');
              }
            }
          }}
        />
      </div>
      <span className="us-muted us-small">
        {tags.length} / {maxTags} tags
      </span>
    </Frame>
  );
});
export interface OTPInputProps extends Appearance, ValueProps<string> {
  label: string;
  length?: number;
  disabled?: boolean;
  name?: string;
  onComplete?: (value: string) => void;
}
export const OTPInput = React.forwardRef<HTMLDivElement, OTPInputProps>(function OTPInput(
  {
    label,
    value,
    defaultValue = '',
    onValueChange,
    length = 6,
    disabled,
    name,
    onComplete,
    ...appearance
  }: OTPInputProps,
  ref,
) {
  const inputId = React.useId();
  const [code, setCode] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const size = clamp(Math.floor(length), 1, 12);
  return (
    <Frame ref={ref} {...appearance}>
      <FieldLabel htmlFor={inputId} label={label} hint={'Enter the ' + size + '-digit code.'}>
        <input
          id={inputId}
          aria-describedby={inputId + '-hint'}
          className="us-input us-otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern={'[0-9]{' + size + '}'}
          maxLength={size}
          name={name}
          disabled={disabled}
          value={code}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, '').slice(0, size);
            setCode(next);
            if (next.length === size && next !== code) onComplete?.(next);
          }}
        />
      </FieldLabel>
    </Frame>
  );
});
export interface FileUploadProps extends Appearance {
  label: string;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  onFilesChange?: (files: File[]) => void;
}
export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(function FileUpload(
  {
    label,
    accept,
    multiple = false,
    maxSize = 10 * 1024 * 1024,
    disabled,
    onFilesChange,
    ...appearance
  }: FileUploadProps,
  ref,
) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [error, setError] = React.useState('');
  const [drag, setDrag] = React.useState(false);
  const id = React.useId();
  function select(incoming: File[]) {
    const types = accept?.split(',').map((t) => t.trim().toLowerCase());
    const invalid = incoming.some(
      (f) =>
        f.size > maxSize ||
        (types &&
          !types.some((t) =>
            t.startsWith('.')
              ? f.name.toLowerCase().endsWith(t)
              : t.endsWith('/*')
                ? f.type.startsWith(t.slice(0, -1))
                : f.type === t,
          )),
    );
    if (invalid) {
      setError(
        'File type or size is not allowed. Maximum ' +
          Math.round(maxSize / 1024 / 1024) +
          ' MB per file.',
      );
      return;
    }
    const next = multiple ? incoming : incoming.slice(0, 1);
    setFiles(next);
    setError('');
    onFilesChange?.(next);
  }
  return (
    <Frame ref={ref} {...appearance}>
      <div
        className={cx('us-dropzone', drag && 'is-dragging')}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!disabled) select(Array.from(e.dataTransfer.files));
        }}
      >
        <span className="us-file-icon" aria-hidden="true">
          ↑
        </span>
        <label className="us-label" htmlFor={id}>
          {label}
        </label>
        <p className="us-muted">Drop files here or choose from your device.</p>
        <input
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-describedby={id + '-status'}
          onChange={(e) => {
            select(Array.from(e.target.files || []));
            e.target.value = '';
          }}
        />
        <p id={id + '-status'} role="status" className="us-small">
          {error ||
            (files.length
              ? files.map((f) => f.name).join(', ')
              : 'Up to ' + Math.round(maxSize / 1024 / 1024) + ' MB per file')}
        </p>
      </div>
    </Frame>
  );
});
export interface DateFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}
export const DateField = React.forwardRef<HTMLDivElement, DateFieldProps>(function DateField(
  { label, className, ...props }: DateFieldProps,
  ref,
) {
  const inputId = React.useId();
  return (
    <Frame ref={ref} className={className}>
      <FieldLabel htmlFor={props.id ?? inputId} label={label}>
        <input {...props} id={props.id ?? inputId} className="us-input" type="date" />
      </FieldLabel>
    </Frame>
  );
});
export type TimeFieldProps = DateFieldProps;
export const TimeField = React.forwardRef<HTMLDivElement, TimeFieldProps>(function TimeField(
  { label, className, ...props }: DateFieldProps,
  ref,
) {
  const inputId = React.useId();
  return (
    <Frame ref={ref} className={className}>
      <FieldLabel htmlFor={props.id ?? inputId} label={label}>
        <input {...props} id={props.id ?? inputId} className="us-input" type="time" />
      </FieldLabel>
    </Frame>
  );
});
