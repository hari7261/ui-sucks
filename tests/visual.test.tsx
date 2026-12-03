import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button, Accordion, Combobox, DropdownMenu, Tooltip, Popover, Drawer, Switch } from '../src';

describe('visual baseline', () => {
  it('styles library controls without a stylesheet and preserves caller overrides', () => {
    render(<><Button>Save</Button><Button style={{borderRadius: 2}}>Custom</Button><Switch aria-label="Notifications"/></>);
    expect(screen.getByRole('button', {name:'Save'}).style.minHeight).toBe('36px');
    expect(screen.getByRole('button', {name:'Custom'}).style.borderRadius).toBe('2px');
    expect(screen.getByRole('switch').style.width).toBe('40px');
  });
  it('keeps accordion interaction and an unstyled opt-out', async () => {
    const user = userEvent.setup();
    render(<><Accordion items={[{value:'a',title:'Details',content:'Description'}]}/><Accordion unstyled items={[{value:'b',title:'Plain',content:'Plain content'}]}/></>);
    const button = screen.getByRole('button', {name:'Details'});
    expect(button.style.width).toBe('100%');
    expect(screen.getByRole('button', {name:'Plain'}).getAttribute('style')).toBeNull();
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded','true');
  });
  it('gives overlay and form triggers consistent minimum height', () => {
    render(<><Combobox label="City" options={[]}/><DropdownMenu trigger="Actions" items={[]} onSelect={()=>{}}/><Tooltip trigger="Help" content="Information"/><Popover trigger="Filters" label="Filters">Options</Popover><Drawer trigger="Preferences" title="Preferences">Content</Drawer></>);
    expect(screen.getByRole('combobox').style.minHeight).toBe('36px');
    for (const name of ['Actions','Help','Filters','Preferences']) {
      expect(screen.getByRole('button',{name}).style.minHeight).toBe('36px');
    }
  });
});
