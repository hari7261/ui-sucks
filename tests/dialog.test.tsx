import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../src/components/dialog';

describe('Dialog', () => {
  it('opens from the trigger and closes on Escape', async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent aria-label="Preferences">
          <DialogTitle>Preferences</DialogTitle>
          <DialogDescription>Manage user settings.</DialogDescription>
          <button type="button">Focusable child</button>
        </DialogContent>
      </Dialog>,
    );

    const trigger = screen.getByRole('button', { name: 'Open dialog' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    fireEvent.keyDown(dialog, { key: 'Escape' });

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });
  it('focuses portalled content immediately and restores focus after real keyboard Escape', async () => {
    const user = userEvent.setup();
    render(<Dialog><DialogTrigger>Open settings</DialogTrigger><DialogContent portalled aria-label="Settings"><button type="button">Done</button></DialogContent></Dialog>);
    const trigger = screen.getByRole('button', { name: 'Open settings' });
    await user.click(trigger);
    expect(screen.getByRole('button', {name:'Done'})).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('dismisses a modal when focus has escaped, but respects an Escape veto', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Dialog defaultOpen><DialogContent portalled aria-label="Settings" onEscapeKeyDown={event => event.preventDefault()}>Settings</DialogContent></Dialog>);
    fireEvent.keyDown(document.body, {key:'Escape'});
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    rerender(<Dialog defaultOpen><DialogContent portalled aria-label="Settings">Settings</DialogContent></Dialog>);
    fireEvent.keyDown(document.body, {key:'Escape'});
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.keyboard('{Escape}');
  });
});
