'use client';
import * as React from 'react';
import { useControllableState } from '../../utils/useControllableState';
import { Action, Frame, cx } from './shared';
import type { Appearance, ValueProps } from './shared';
import { CopyButton } from './actions';
export interface PricingCardProps extends Appearance {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  action: React.ReactNode;
  featured?: boolean;
}
export const PricingCard = React.forwardRef<HTMLDivElement, PricingCardProps>(function PricingCard(
  {
    name,
    price,
    period = '/ month',
    description,
    features,
    action,
    featured,
    ...appearance
  }: PricingCardProps,
  ref,
) {
  return (
    <Frame
      ref={ref}
      {...appearance}
      className={cx('us-panel us-pricing', featured && 'is-featured', appearance.className)}
    >
      <div className="us-row us-between">
        <h3>{name}</h3>
        {featured && <span className="us-chip">Recommended</span>}
      </div>
      <p className="us-muted">{description}</p>
      <div>
        <strong className="us-stat-value">{price}</strong>{' '}
        <span className="us-muted">{period}</span>
      </div>
      <ul>
        {features.map((feature) => (
          <li key={feature}>
            <span aria-hidden="true">✓</span>
            {feature}
          </li>
        ))}
      </ul>
      {action}
    </Frame>
  );
});
export interface ProfileCardProps extends Appearance {
  name: string;
  subtitle: string;
  initials?: string;
  bio?: string;
  details?: { label: string; value: string }[];
  action?: React.ReactNode;
}
export const ProfileCard = React.forwardRef<HTMLDivElement, ProfileCardProps>(function ProfileCard(
  { name, subtitle, initials, bio, details = [], action, ...appearance }: ProfileCardProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance} className={cx('us-panel us-profile', appearance.className)}>
      <div className="us-row">
        <span className="us-avatar us-avatar-lg" aria-hidden="true">
          {initials ||
            name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')}
        </span>
        <div>
          <h3>{name}</h3>
          <span className="us-muted">{subtitle}</span>
        </div>
      </div>
      {bio && <p>{bio}</p>}
      <dl className="us-profile-details">
        {details.map((d) => (
          <div key={d.label}>
            <dt>{d.label}</dt>
            <dd>{d.value}</dd>
          </div>
        ))}
      </dl>
      {action}
    </Frame>
  );
});
export interface Setting {
  id: string;
  label: string;
  description: string;
  disabled?: boolean;
}
export interface SettingsPanelProps extends Appearance, ValueProps<string[]> {
  title: string;
  settings: Setting[];
}
export const SettingsPanel = React.forwardRef<HTMLDivElement, SettingsPanelProps>(
  function SettingsPanel(
    { title, settings, value, defaultValue = [], onValueChange, ...appearance }: SettingsPanelProps,
    ref,
  ) {
    const [selected, setSelected] = useControllableState({
      value,
      defaultValue,
      onChange: onValueChange,
    });
    return (
      <Frame ref={ref} {...appearance} className={cx('us-panel', appearance.className)}>
        <h3>{title}</h3>
        <div className="us-settings">
          {settings.map((setting) => (
            <label key={setting.id} aria-label={setting.label}>
              <span className="us-grow">
                <strong>{setting.label}</strong>
                <small className="us-muted us-block">{setting.description}</small>
              </span>
              <input
                aria-label={setting.label}
                type="checkbox"
                role="switch"
                disabled={setting.disabled}
                checked={selected.includes(setting.id)}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, setting.id]
                      : selected.filter((v) => v !== setting.id),
                  )
                }
              />
            </label>
          ))}
        </div>
      </Frame>
    );
  },
);
export interface Notification {
  id: string;
  title: string;
  description: string;
  time: string;
}
export interface NotificationInboxProps extends Appearance, ValueProps<string[]> {
  items: Notification[];
  title?: string;
}
export const NotificationInbox = React.forwardRef<HTMLDivElement, NotificationInboxProps>(
  function NotificationInbox(
    {
      items,
      title = 'Inbox',
      value,
      defaultValue = [],
      onValueChange,
      ...appearance
    }: NotificationInboxProps,
    ref,
  ) {
    const [read, setRead] = useControllableState({ value, defaultValue, onChange: onValueChange });
    const [unreadOnly, setUnreadOnly] = React.useState(false);
    const unread = items.filter((n) => !read.includes(n.id));
    const shown = unreadOnly ? unread : items;
    return (
      <Frame ref={ref} {...appearance} className={cx('us-panel', appearance.className)}>
        <div className="us-row us-between">
          <h3>
            {title} <span className="us-chip">{unread.length}</span>
          </h3>
          <Action disabled={!unread.length} onClick={() => setRead(items.map((n) => n.id))}>
            Mark all read
          </Action>
        </div>
        <Action aria-pressed={unreadOnly} onClick={() => setUnreadOnly(!unreadOnly)}>
          Unread only
        </Action>
        <ul className="us-list">
          {shown.map((n) => (
            <li key={n.id}>
              <button
                className="us-inbox-item"
                type="button"
                aria-pressed={read.includes(n.id)}
                onClick={() =>
                  setRead(read.includes(n.id) ? read.filter((id) => id !== n.id) : [...read, n.id])
                }
              >
                <span
                  className={cx('us-dot', read.includes(n.id) && 'is-read')}
                  aria-hidden="true"
                />
                <span className="us-grow">
                  <strong>{n.title}</strong>
                  <span className="us-muted us-block">{n.description}</span>
                  <small className="us-muted">{n.time}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {!shown.length && (
          <p role="status" className="us-muted">
            You’re all caught up.
          </p>
        )}
      </Frame>
    );
  },
);
export interface ChecklistProps extends Appearance, ValueProps<string[]> {
  title: string;
  items: { id: string; label: string; description?: string }[];
}
export const Checklist = React.forwardRef<HTMLDivElement, ChecklistProps>(function Checklist(
  { title, items, value, defaultValue = [], onValueChange, ...appearance }: ChecklistProps,
  ref,
) {
  const [checked, setChecked] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const completed = items.filter((i) => checked.includes(i.id)).length;
  return (
    <Frame ref={ref} {...appearance} className={cx('us-panel', appearance.className)}>
      <div className="us-row us-between">
        <h3>{title}</h3>
        <span className="us-small" role="status">
          {completed} / {items.length}
        </span>
      </div>
      <progress aria-label={title} value={completed} max={items.length || 1} />
      <ul className="us-list">
        {items.map((item) => (
          <li key={item.id}>
            <label className="us-row">
              <input
                type="checkbox"
                checked={checked.includes(item.id)}
                onChange={(e) =>
                  setChecked(
                    e.target.checked ? [...checked, item.id] : checked.filter((v) => v !== item.id),
                  )
                }
              />
              <span>
                <strong className={checked.includes(item.id) ? 'us-completed' : undefined}>
                  {item.label}
                </strong>
                {item.description && (
                  <small className="us-muted us-block">{item.description}</small>
                )}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Frame>
  );
});
export interface FileListProps extends Appearance {
  files: { id: string; name: string; size: string; href?: string }[];
  onRemove?: (id: string) => void;
}
export const FileList = React.forwardRef<HTMLDivElement, FileListProps>(function FileList(
  { files, onRemove, ...appearance }: FileListProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance}>
      <ul className="us-list">
        {files.map((file) => (
          <li key={file.id} className="us-row">
            <span className="us-file-icon" aria-hidden="true">
              ↳
            </span>
            <span className="us-grow">
              <strong>{file.name}</strong>
              <small className="us-muted us-block">{file.size}</small>
            </span>
            {file.href && (
              <a
                className="us-button"
                href={file.href}
                download
                aria-label={'Download ' + file.name}
              >
                ↓
              </a>
            )}
            {onRemove && (
              <Action aria-label={'Remove ' + file.name} onClick={() => onRemove(file.id)}>
                ×
              </Action>
            )}
          </li>
        ))}
      </ul>
      {!files.length && (
        <p className="us-muted" role="status">
          No files yet.
        </p>
      )}
    </Frame>
  );
});
export interface CodeBlockProps extends Appearance {
  code: string;
  language?: string;
  filename?: string;
  lineNumbers?: boolean;
}
export const CodeBlock = React.forwardRef<HTMLDivElement, CodeBlockProps>(function CodeBlock(
  { code, language = 'tsx', filename, lineNumbers = true, ...appearance }: CodeBlockProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance} className={cx('us-code', appearance.className)}>
      <div className="us-row us-between">
        <span>{filename || language}</span>
        <CopyButton value={code} />
      </div>
      {/* Native overflow content needs a keyboard scroll target. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre tabIndex={0} aria-label={filename || language + ' code'}>
        <code>
          {code.split('\n').map((line, i) => (
            <span className="us-code-line" key={i}>
              {lineNumbers && (
                <span className="us-line-number" aria-hidden="true">
                  {i + 1}
                </span>
              )}
              {line || ' '}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </Frame>
  );
});
export interface ReadMoreProps extends Appearance {
  text: string;
  limit?: number;
  moreLabel?: string;
  lessLabel?: string;
}
export const ReadMore = React.forwardRef<HTMLDivElement, ReadMoreProps>(function ReadMore(
  {
    text,
    limit = 140,
    moreLabel = 'Read more',
    lessLabel = 'Show less',
    ...appearance
  }: ReadMoreProps,
  ref,
) {
  const [expanded, setExpanded] = React.useState(false);
  const id = React.useId();
  return (
    <Frame ref={ref} {...appearance}>
      <p id={id}>
        {expanded || text.length <= limit
          ? text
          : text.slice(0, Math.max(1, limit)).trimEnd() + '…'}
      </p>
      {text.length > limit && (
        <Action aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          {expanded ? lessLabel : moreLabel} <span aria-hidden="true">{expanded ? '−' : '+'}</span>
        </Action>
      )}
    </Frame>
  );
});
export interface DisclosureProps extends Appearance {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}
export const Disclosure = React.forwardRef<HTMLDivElement, DisclosureProps>(function Disclosure(
  { title, children, defaultOpen = false, ...appearance }: DisclosureProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance}>
      <details className="us-disclosure" open={defaultOpen || undefined}>
        <summary>
          {title}
          <span aria-hidden="true">+</span>
        </summary>
        <div>{children}</div>
      </details>
    </Frame>
  );
});
export interface SearchableListProps extends Appearance {
  label: string;
  items: { id: string; label: string; description?: string; disabled?: boolean }[];
  onSelect?: (id: string) => void;
  emptyMessage?: string;
}
export const SearchableList = React.forwardRef<HTMLDivElement, SearchableListProps>(
  function SearchableList(
    {
      label,
      items,
      onSelect,
      emptyMessage = 'No matches. Try a different search.',
      ...appearance
    }: SearchableListProps,
    ref,
  ) {
    const [query, setQuery] = React.useState('');
    const [selected, setSelected] = React.useState('');
    const filtered = items.filter((i) =>
      (i.label + ' ' + (i.description || '')).toLowerCase().includes(query.toLowerCase()),
    );
    return (
      <Frame ref={ref} {...appearance} className={cx('us-panel', appearance.className)}>
        <label className="us-field">
          <span className="us-label">{label}</span>
          <input
            className="us-input"
            type="search"
            value={query}
            placeholder="Search items…"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <ul className="us-list">
          {filtered.map((item) => (
            <li key={item.id}>
              <Action
                className="us-list-action"
                disabled={item.disabled}
                aria-pressed={selected === item.id}
                onClick={() => {
                  setSelected(item.id);
                  onSelect?.(item.id);
                }}
              >
                <span>
                  <strong>{item.label}</strong>
                  {item.description && (
                    <small className="us-muted us-block">{item.description}</small>
                  )}
                </span>
                <span aria-hidden="true">{selected === item.id ? '✓' : '↗'}</span>
              </Action>
            </li>
          ))}
        </ul>
        {!filtered.length && <p role="status">{emptyMessage}</p>}
      </Frame>
    );
  },
);
