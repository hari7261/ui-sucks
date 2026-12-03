'use client';
import * as React from 'react';
import { Action, Frame, cx, clamp } from './shared';
import { useControllableState } from '../../utils/useControllableState';
import type { Appearance, ValueProps } from './shared';
export interface DataColumn {
  key: string;
  label: string;
  numeric?: boolean;
}
export interface DataTableProps extends Appearance {
  columns: DataColumn[];
  rows: Record<string, string | number>[];
  caption: string;
  pageSize?: number;
  searchable?: boolean;
}
export const DataTable = React.forwardRef<HTMLDivElement, DataTableProps>(function DataTable(
  { columns, rows, caption, pageSize = 5, searchable = true, ...appearance }: DataTableProps,
  ref,
) {
  const [query, setQuery] = React.useState('');
  const [sort, setSort] = React.useState({ key: '', descending: false });
  const [page, setPage] = React.useState(0);
  const filtered = rows.filter((row) =>
    columns.some((c) =>
      String(row[c.key] ?? '')
        .toLowerCase()
        .includes(query.toLowerCase()),
    ),
  );
  const sorted = [...filtered].sort((a, b) => {
    const av = a[sort.key] ?? '',
      bv = b[sort.key] ?? '';
    const diff =
      typeof av === 'number' && typeof bv === 'number'
        ? av - bv
        : String(av).localeCompare(String(bv));
    return sort.descending ? -diff : diff;
  });
  const size = Math.max(1, Math.floor(pageSize));
  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const current = Math.min(page, pages - 1);
  return (
    <Frame ref={ref} {...appearance} className={cx('us-panel us-data-table', appearance.className)}>
      {searchable && (
        <input
          className="us-input"
          type="search"
          aria-label={'Search ' + caption}
          placeholder="Filter records…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />
      )}
      {/* Scrollable region must be keyboard reachable. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="us-table-scroll" role="region" aria-label={caption} tabIndex={0}>
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  aria-sort={
                    sort.key === c.key ? (sort.descending ? 'descending' : 'ascending') : 'none'
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      setSort({ key: c.key, descending: sort.key === c.key && !sort.descending })
                    }
                  >
                    {c.label}{' '}
                    <span aria-hidden="true">
                      {sort.key === c.key ? (sort.descending ? '↓' : '↑') : '↕'}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(current * size, (current + 1) * size).map((row, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key} className={c.numeric ? 'us-numeric' : undefined}>
                    {row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
            {!sorted.length && (
              <tr>
                <td colSpan={columns.length}>No records match your search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="us-row us-between">
        <span className="us-muted us-small" role="status">
          {sorted.length} records · Page {current + 1} of {pages}
        </span>
        <div className="us-row">
          <Action
            aria-label="Previous page"
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            ←
          </Action>
          <Action
            aria-label="Next page"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            →
          </Action>
        </div>
      </div>
    </Frame>
  );
});
export interface StatCardProps extends Appearance {
  label: string;
  value: string;
  change?: string;
  description?: string;
  trend?: number[];
}
export const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(function StatCard(
  { label, value, change, description, trend = [], ...appearance }: StatCardProps,
  ref,
) {
  const low = Math.min(...trend),
    range = Math.max(...trend) - low || 1;
  return (
    <Frame ref={ref} {...appearance} className={cx('us-panel us-stat', appearance.className)}>
      <span className="us-muted">{label}</span>
      <div className="us-row us-between">
        <strong className="us-stat-value">{value}</strong>
        {change && <span className="us-chip">{change}</span>}
      </div>
      {trend.length > 1 && (
        <svg viewBox="0 0 240 48" className="us-sparkline" aria-hidden="true">
          <polyline
            points={trend
              .map((n, i) => `${(i * 240) / (trend.length - 1)},${44 - ((n - low) * 40) / range}`)
              .join(' ')}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {description && <span className="us-muted us-small">{description}</span>}
    </Frame>
  );
});
export interface DescriptionListProps extends Appearance {
  items: { label: string; value: React.ReactNode }[];
}
export const DescriptionList = React.forwardRef<HTMLDivElement, DescriptionListProps>(
  function DescriptionList({ items, ...appearance }: DescriptionListProps, ref) {
    return (
      <Frame ref={ref} {...appearance}>
        <dl className="us-description">
          {items.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </Frame>
    );
  },
);
export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  date?: string;
  complete?: boolean;
}
export interface TimelineProps extends Appearance {
  items: TimelineItem[];
  label?: string;
}
export const Timeline = React.forwardRef<HTMLDivElement, TimelineProps>(function Timeline(
  { items, label = 'Timeline', ...appearance }: TimelineProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance}>
      <ol className="us-timeline" aria-label={label}>
        {items.map((item) => (
          <li key={item.id}>
            <span className="us-timeline-dot" aria-label={item.complete ? 'Completed' : 'Pending'}>
              {item.complete ? '✓' : '·'}
            </span>
            <div>
              <strong>{item.title}</strong>
              {item.description && <p>{item.description}</p>}
              {item.date && <span className="us-muted us-small">{item.date}</span>}
            </div>
          </li>
        ))}
      </ol>
    </Frame>
  );
});
export interface ActivityFeedProps extends Appearance {
  items: { id: string; actor: string; action: string; time: string }[];
  limit?: number;
}
export const ActivityFeed = React.forwardRef<HTMLDivElement, ActivityFeedProps>(
  function ActivityFeed({ items, limit = 3, ...appearance }: ActivityFeedProps, ref) {
    const [all, setAll] = React.useState(false);
    return (
      <Frame ref={ref} {...appearance}>
        <ul className="us-list">
          {items.slice(0, all ? items.length : limit).map((item) => (
            <li className="us-row" key={item.id}>
              <span className="us-avatar" aria-hidden="true">
                {item.actor
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </span>
              <div className="us-grow">
                <strong>{item.actor}</strong> {item.action}
                <small className="us-muted us-block">{item.time}</small>
              </div>
            </li>
          ))}
        </ul>
        {items.length > limit && (
          <Action aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? 'Show less' : 'View all activity'}
          </Action>
        )}
      </Frame>
    );
  },
);
export interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
}
export interface TreeViewProps extends Appearance {
  nodes: TreeNode[];
  label: string;
  onSelect?: (id: string) => void;
}
export const TreeView = React.forwardRef<HTMLDivElement, TreeViewProps>(function TreeView(
  { nodes, label, onSelect, ...appearance }: TreeViewProps,
  ref,
) {
  const [selected, setSelected] = React.useState('');
  function branch(items: TreeNode[]): React.ReactNode {
    return (
      <ul className="us-tree">
        {items.map((node) => (
          <li key={node.id}>
            {node.children?.length ? (
              <details>
                <summary>{node.label}</summary>
                {branch(node.children)}
              </details>
            ) : (
              <Action
                aria-pressed={selected === node.id}
                onClick={() => {
                  setSelected(node.id);
                  onSelect?.(node.id);
                }}
              >
                <span aria-hidden="true">↳</span> {node.label}
              </Action>
            )}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <Frame ref={ref} {...appearance}>
      <nav aria-label={label}>{branch(nodes)}</nav>
    </Frame>
  );
});
export interface CalendarProps extends Appearance, ValueProps<string> {
  label?: string;
  min?: string;
  max?: string;
  initialMonth?: string;
}
const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  {
    value,
    defaultValue = '',
    onValueChange,
    label = 'Choose a date',
    min,
    max,
    initialMonth,
    ...appearance
  }: CalendarProps,
  ref,
) {
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [month, setMonth] = React.useState(() => {
    const date = new Date(
      (initialMonth || value || defaultValue || dateKey(new Date())).slice(0, 7) + '-01T12:00:00',
    );
    return Number.isNaN(date.getTime()) ? new Date() : date;
  });
  const year = month.getFullYear(),
    m = month.getMonth(),
    count = new Date(year, m + 1, 0).getDate(),
    start = new Date(year, m, 1).getDay();
  const grid = React.useRef<HTMLDivElement>(null);
  const title = month.toLocaleDateString('en', { month: 'long', year: 'numeric' });
  function moveMonth(delta: number) {
    setMonth(new Date(year, m + delta, 1));
  }
  return (
    <Frame ref={ref} {...appearance} className={cx('us-panel us-calendar', appearance.className)}>
      <div className="us-row us-between">
        <Action aria-label="Previous month" onClick={() => moveMonth(-1)}>
          ←
        </Action>
        <strong aria-live="polite">{title}</strong>
        <Action aria-label="Next month" onClick={() => moveMonth(1)}>
          →
        </Action>
      </div>
      <div className="us-calendar-grid" aria-hidden="true">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div ref={grid} className="us-calendar-grid" role="group" aria-label={label + ', ' + title}>
        {Array.from({ length: start }, (_, i) => (
          <span key={'empty' + i} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const key = dateKey(new Date(year, m, i + 1));
          return (
            <Action
              key={key}
              disabled={!!((min && key < min) || (max && key > max))}
              aria-label={new Date(year, m, i + 1).toLocaleDateString('en', { dateStyle: 'full' })}
              aria-pressed={selected === key}
              aria-current={key === dateKey(new Date()) ? 'date' : undefined}
              onClick={() => setSelected(key)}
              onKeyDown={(e) => {
                const offset = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
                if (offset) {
                  e.preventDefault();
                  const buttons = grid.current?.querySelectorAll<HTMLButtonElement>('button');
                  const target = buttons?.[i + offset];
                  if (target && !target.disabled) target.focus();
                }
              }}
            >
              {i + 1}
            </Action>
          );
        })}
      </div>
      <p className="us-small us-muted" role="status">
        {selected ? 'Selected: ' + selected : 'Select a day to continue'}
      </p>
    </Frame>
  );
});
export interface EmptyStateProps extends Appearance {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, action, icon = '◇', ...appearance }: EmptyStateProps,
  ref,
) {
  return (
    <Frame ref={ref} {...appearance} className={cx('us-empty', appearance.className)}>
      <span className="us-empty-icon" aria-hidden="true">
        {icon}
      </span>
      <h3>{title}</h3>
      <p className="us-muted">{description}</p>
      {action}
    </Frame>
  );
});
export interface KeyValueEditorProps
  extends Appearance, ValueProps<{ key: string; value: string }[]> {
  label: string;
}
export const KeyValueEditor = React.forwardRef<HTMLDivElement, KeyValueEditorProps>(
  function KeyValueEditor(
    { label, value, defaultValue = [], onValueChange, ...appearance }: KeyValueEditorProps,
    ref,
  ) {
    const [rows, setRows] = useControllableState({ value, defaultValue, onChange: onValueChange });
    return (
      <Frame ref={ref} {...appearance}>
        <span className="us-label">{label}</span>
        <div className="us-stack">
          {rows.map((row, i) => (
            <div className="us-key-row" key={i}>
              <input
                className="us-input"
                aria-label={'Key ' + (i + 1)}
                value={row.key}
                onChange={(e) =>
                  setRows(rows.map((r, j) => (j === i ? { ...r, key: e.target.value } : r)))
                }
              />
              <input
                className="us-input"
                aria-label={'Value ' + (i + 1)}
                value={row.value}
                onChange={(e) =>
                  setRows(rows.map((r, j) => (j === i ? { ...r, value: e.target.value } : r)))
                }
              />
              <Action
                aria-label={'Remove row ' + (i + 1)}
                onClick={() => setRows(rows.filter((_, j) => j !== i))}
              >
                ×
              </Action>
            </div>
          ))}
          <Action onClick={() => setRows([...rows, { key: '', value: '' }])}>+ Add property</Action>
        </div>
      </Frame>
    );
  },
);
export interface MetricBarProps extends Appearance {
  label: string;
  value: number;
  max?: number;
  unit?: string;
}
export const MetricBar = React.forwardRef<HTMLDivElement, MetricBarProps>(function MetricBar(
  { label, value, max = 100, unit = '', ...appearance }: MetricBarProps,
  ref,
) {
  const bound = Math.max(1, max),
    current = clamp(value, 0, bound);
  return (
    <Frame ref={ref} {...appearance}>
      <div className="us-row us-between">
        <span>{label}</span>
        <span className="us-muted">
          {current}
          {unit} / {bound}
          {unit}
        </span>
      </div>
      <meter className="us-meter" aria-label={label} min={0} max={bound} value={current} />
    </Frame>
  );
});
