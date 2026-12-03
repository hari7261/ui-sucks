import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Combobox, Tooltip, Popover, DropdownMenu, Drawer } from '../src';

describe('Combobox', () => {
  it('filters, skips disabled options, selects with Enter and submits a value', async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    render(<form><Combobox label="City" name="city" onValueChange={changed}
      options={[{value:'a',label:'Austin',disabled:true},{value:'b',label:'Austin North'},{value:'c',label:'Boston'}]} /></form>);
    const input = screen.getByRole('combobox', {name:'City'});
    await user.click(input);
    await user.type(input,'Aus');
    expect(screen.queryByRole('option',{name:'Boston'})).not.toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(changed).toHaveBeenCalledWith('b');
    expect(input).toHaveValue('Austin North');
    expect(input).toHaveAttribute('aria-expanded','false');
    expect(new FormData(input.closest('form') ?? undefined).get('city')).toBe('b');
  });
  it('dismisses on Escape without changing the selected value', async () => {
    const user = userEvent.setup();
    render(<Combobox label="City" defaultValue="a" options={[{value:'a',label:'Austin'}]} />);
    const input = screen.getByRole('combobox');
    await user.click(input);
    await user.type(input,'Z');
    expect(screen.getByRole('status')).toHaveTextContent('No matching options');
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('Austin');
  });
});
describe('Tooltip', () => {
  it('shows on keyboard focus and dismisses with Escape', async () => {
    const user = userEvent.setup();
    render(<Tooltip trigger="Help" content="More information" />);
    await user.tab();
    expect(screen.getByRole('tooltip')).toBeVisible();
    expect(screen.getByRole('button')).toHaveAccessibleDescription('More information');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveFocus();
  });
});
describe('Popover', () => {
  it('moves focus to content and restores it on Escape', async () => {
    const user = userEvent.setup();
    render(<Popover trigger="Filters" label="Filters"><button type="button">Apply</button></Popover>);
    const trigger = screen.getByRole('button',{name:'Filters'});
    await user.click(trigger);
    expect(screen.getByRole('button',{name:'Apply'})).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
  it('dismisses when clicking outside without stealing focus', async () => {
    const user = userEvent.setup();
    render(<><Popover trigger="Open" label="Details">Details</Popover><button type="button">Outside</button></>);
    await user.click(screen.getByRole('button',{name:'Open'}));
    const outside = screen.getByRole('button',{name:'Outside'});
    await user.click(outside);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
  });
});
describe('DropdownMenu', () => {
  it('supports keyboard navigation, disabled items and selection', async () => {
    const user = userEvent.setup();
    const select = vi.fn();
    render(<DropdownMenu trigger="Actions" onSelect={select} items={[
      {value:'a',label:'Edit'},{value:'b',label:'Delete',disabled:true},{value:'c',label:'Archive'}]} />);
    const trigger = screen.getByRole('button',{name:'Actions'});
    await user.click(trigger);
    expect(screen.getByRole('menuitem',{name:'Edit'})).toHaveFocus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(select).toHaveBeenCalledWith('c');
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
describe('Drawer', () => {
  it('synchronizes modal open and close with native dialog methods', async () => {
    const user = userEvent.setup();
    const prototype = HTMLDialogElement.prototype;
    const savedShow = Object.getOwnPropertyDescriptor(prototype, 'showModal');
    const savedClose = Object.getOwnPropertyDescriptor(prototype, 'close');
    const show = vi.fn(function(this: HTMLDialogElement) { this.setAttribute('open',''); });
    const close = vi.fn(function(this: HTMLDialogElement) { this.removeAttribute('open'); });
    Object.defineProperty(prototype, 'showModal', { configurable: true, writable: true, value: show });
    Object.defineProperty(prototype, 'close', { configurable: true, writable: true, value: close });
    try {
    render(<Drawer trigger="Settings" title="Account settings" side="left">Preferences</Drawer>);
    const trigger = screen.getByRole('button',{name:'Settings'});
    await user.click(trigger);
    expect(show).toHaveBeenCalled();
    const dialog = screen.getByRole('dialog',{name:'Account settings'});
    expect(dialog).toHaveAttribute('data-side','left');
    fireEvent(dialog,new Event('cancel',{cancelable:true}));
    expect(dialog).not.toHaveAttribute('open');
    expect(close).toHaveBeenCalled();
    expect(trigger).toHaveFocus();
    } finally {
      if (savedShow) Object.defineProperty(prototype, 'showModal', savedShow);
      else Reflect.deleteProperty(prototype, 'showModal');
      if (savedClose) Object.defineProperty(prototype, 'close', savedClose);
      else Reflect.deleteProperty(prototype, 'close');
    }
  });
});
