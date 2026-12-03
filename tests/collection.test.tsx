import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import * as UI from '../src';
import { createRef } from 'react';

describe('collection interactions', () => {
  it('forwards public refs to roots and action buttons', () => {
    const field = createRef<HTMLDivElement>();
    const button = createRef<HTMLButtonElement>();
    render(
      <>
        <UI.SearchField label="Search" ref={field} />
        <UI.LoadingButton ref={button}>Save</UI.LoadingButton>
      </>,
    );
    expect(field.current?.querySelector('input')).toBe(screen.getByRole('searchbox'));
    expect(button.current).toBe(screen.getByRole('button', { name: 'Save' }));
  });
  it('copies the exact value and reports a clipboard rejection', async () => {
    const user = userEvent.setup();
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<UI.CopyButton value="exact text" />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(write).toHaveBeenCalledWith('exact text');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
    write.mockRejectedValueOnce(new Error('denied'));
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(screen.getByRole('status')).toHaveTextContent('Copy unavailable');
    write.mockRestore();
  });
  it('prevents repeat activation while loading', async () => {
    const click = vi.fn();
    render(
      <UI.LoadingButton loading onClick={click}>
        Save
      </UI.LoadingButton>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });
  it('requires confirmation and supports Escape cancellation', async () => {
    const user = userEvent.setup(),
      confirm = vi.fn();
    render(<UI.ConfirmButton onConfirm={confirm}>Archive</UI.ConfirmButton>);
    await user.click(screen.getByRole('button', { name: 'Archive' }));
    expect(confirm).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Archive' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Archive' }));
    await user.click(screen.getByRole('button', { name: 'Confirm action' }));
    expect(confirm).toHaveBeenCalledTimes(1);
  });
  it('keeps controlled selections under caller ownership', async () => {
    const change = vi.fn();
    const { rerender } = render(
      <UI.ToggleGroup
        label="Tools"
        options={[{ value: 'a', label: 'Grid' }]}
        value={[]}
        onValueChange={change}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Grid' }));
    expect(change).toHaveBeenCalledWith(['a']);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    rerender(
      <UI.ToggleGroup
        label="Tools"
        options={[{ value: 'a', label: 'Grid' }]}
        value={['a']}
        onValueChange={change}
      />,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });
  it('clears search and restores focus', async () => {
    render(<UI.SearchField label="Find" defaultValue="hello" />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });
  it('reveals a password without submitting or losing its value', async () => {
    const submit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={submit}>
        <UI.PasswordField label="Password" defaultValue="private" />
      </form>,
    );
    const input = document.querySelector('input')!;
    expect(input.type).toBe('password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');
    expect(input.value).toBe('private');
    expect(submit).not.toHaveBeenCalled();
  });
  it('enforces numeric bounds and fractional steps', async () => {
    render(<UI.NumberField label="Seats" min={1} max={2} step={0.5} defaultValue={1.5} />);
    await userEvent.click(screen.getByRole('button', { name: 'Increase Seats' }));
    expect(screen.getByRole('spinbutton')).toHaveValue(2);
    expect(screen.getByRole('button', { name: 'Increase Seats' })).toBeDisabled();
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '20' } });
    expect(screen.getByRole('spinbutton')).toHaveValue(2);
  });
  it('adds unique tags, honors limits and removes tags', async () => {
    const user = userEvent.setup();
    render(<UI.TagInput label="Tags" maxTags={2} defaultValue={['Design']} />);
    const input = screen.getByRole('textbox');
    await user.type(input, 'Design{Enter}');
    expect(screen.getAllByRole('button', { name: 'Remove Design' })).toHaveLength(1);
    await user.clear(input);
    await user.type(input, 'React{Enter}');
    expect(input).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Remove Design' }));
    expect(input).not.toBeDisabled();
  });
  it('normalizes pasted OTP values and calls completion', () => {
    const complete = vi.fn();
    render(<UI.OTPInput label="Code" length={4} onComplete={complete} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '1a2345' } });
    expect(screen.getByRole('textbox')).toHaveValue('1234');
    expect(complete).toHaveBeenCalledWith('1234');
  });
  it('rejects invalid dropped files and accepts valid ones', () => {
    const changed = vi.fn();
    const { container } = render(
      <UI.FileUpload label="Documents" accept=".txt" maxSize={10} onFilesChange={changed} />,
    );
    fireEvent.drop(container.querySelector('.us-dropzone')!, {
      dataTransfer: { files: [new File(['123'], 'bad.pdf', { type: 'application/pdf' })] },
    });
    expect(changed).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('not allowed');
    fireEvent.drop(container.querySelector('.us-dropzone')!, {
      dataTransfer: { files: [new File(['abc'], 'good.txt', { type: 'text/plain' })] },
    });
    expect(changed).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('good.txt');
  });
  it('sorts numeric columns, filters rows, and resets pagination', async () => {
    const user = userEvent.setup();
    render(
      <UI.DataTable
        caption="Team"
        pageSize={1}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'count', label: 'Count' },
        ]}
        rows={[
          { name: 'Sam', count: 12 },
          { name: 'Alex', count: 2 },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Count/ }));
    expect(screen.getByRole('cell', { name: 'Alex' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByRole('cell', { name: 'Sam' })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'Alex');
    expect(screen.getByRole('cell', { name: 'Alex' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'missing');
    expect(screen.getByText('No records match your search.')).toBeInTheDocument();
  });
  it('constrains calendar selection and handles month rollover', async () => {
    const user = userEvent.setup(),
      change = vi.fn();
    render(
      <UI.Calendar
        initialMonth="2026-12-01"
        min="2026-12-03"
        max="2027-01-05"
        onValueChange={change}
      />,
    );
    expect(screen.getByRole('button', { name: 'Tuesday, December 1, 2026' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Thursday, December 3, 2026' }));
    expect(change).toHaveBeenCalledWith('2026-12-03');
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('button', { name: 'Wednesday, January 6, 2027' })).toBeDisabled();
  });
  it('updates checklist progress and controlled settings callbacks', async () => {
    const changed = vi.fn();
    render(
      <>
        <UI.Checklist title="Launch" items={[{ id: 'a', label: 'Review' }]} />
        <UI.SettingsPanel
          title="Preferences"
          settings={[{ id: 'email', label: 'Email', description: 'Updates' }]}
          value={[]}
          onValueChange={changed}
        />
      </>,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Review' }));
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '1');
    await userEvent.click(screen.getByRole('switch'));
    expect(changed).toHaveBeenCalledWith(['email']);
    expect(screen.getByRole('switch')).not.toBeChecked();
  });
  it('filters unread notifications and marks all read', async () => {
    render(
      <UI.NotificationInbox
        items={[{ id: 'a', title: 'Review', description: 'Ready', time: 'Now' }]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Unread only' }));
    await userEvent.click(screen.getByRole('button', { name: 'Mark all read' }));
    expect(screen.getByText('You’re all caught up.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mark all read' })).toBeDisabled();
  });
  it('adds and removes metadata rows', async () => {
    render(<UI.KeyValueEditor label="Metadata" />);
    await userEvent.click(screen.getByRole('button', { name: '+ Add property' }));
    expect(screen.getByRole('textbox', { name: 'Key 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove row 1' }));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
  it('pauses, resumes, completes once and resets the timer', () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const { unmount } = render(<UI.Countdown seconds={2} onComplete={done} />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('timer')).toHaveTextContent('00:01');
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => vi.advanceTimersByTime(3000));
    expect(done).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    act(() => vi.advanceTimersByTime(1200));
    expect(done).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('timer')).toHaveTextContent('00:02');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });
  it('supports radio keyboard selection and skips disabled choices', async () => {
    const user = userEvent.setup();
    render(
      <UI.SegmentedControl
        label="Views"
        defaultValue="a"
        options={[
          { value: 'a', label: 'One' },
          { value: 'b', label: 'Two', disabled: true },
          { value: 'c', label: 'Three' },
        ]}
      />,
    );
    const group = screen.getByRole('group', { name: 'Views' });
    within(group).getByRole('radio', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(within(group).getByRole('radio', { name: 'Three' })).toBeChecked();
  });
  it('expands text and dismisses notices', async () => {
    render(
      <>
        <UI.ReadMore text="Long enough content to expand." limit={4} />
        <UI.InlineNotice title="Saved" dismissible />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: /Read more/ }));
    expect(screen.getByText('Long enough content to expand.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notice' }));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });
});
