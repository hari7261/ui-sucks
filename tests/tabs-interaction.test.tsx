import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../src';
describe('tabs interaction', () => {
  it('links panels and supports keyboard navigation skipping disabled tabs', async () => {
    const user = userEvent.setup();
    render(<Tabs defaultValue="a"><TabsList><TabsTrigger value="a">First</TabsTrigger><TabsTrigger value="b" disabled>Disabled</TabsTrigger><TabsTrigger value="c">Third</TabsTrigger></TabsList><TabsContent value="a">First panel</TabsContent><TabsContent value="c">Third panel</TabsContent></Tabs>);
    const first = screen.getByRole('tab', {name:'First'});
    const third = screen.getByRole('tab', {name:'Third'});
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', first.id);
    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(third).toHaveFocus();
    expect(third).toHaveAttribute('aria-selected','true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Third panel');
    await user.keyboard('{Home}');
    expect(first).toHaveFocus();
  });
});
