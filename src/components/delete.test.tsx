import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { addItem } from '../test/helpers';

describe('Delete a todo (slice 5.3)', () => {
  it('5.3.1 renders a delete control for each todo', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'buy milk');
    expect(screen.getByRole('button', { name: /delete buy milk/i })).toBeInTheDocument();
  });

  it('5.3.2 removes only the targeted todo', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'first');
    await addItem(user, 'second');
    await user.click(screen.getByRole('button', { name: /delete first/i }));
    expect(screen.queryByText('first')).not.toBeInTheDocument();
    expect(screen.getByText('second')).toBeInTheDocument();
  });

  it('5.3.3 updates the active counter after a delete', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'a');
    await addItem(user, 'b');
    expect(screen.getByText(/2 items left/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^delete a$/i }));
    expect(screen.getByText(/1 item left/i)).toBeInTheDocument();
  });

  it('5.3.4 restores the empty state after deleting the last todo', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'only');
    await user.click(screen.getByRole('button', { name: /delete only/i }));
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
