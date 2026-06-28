import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { addItem } from '../test/helpers';

describe('Toggle complete + active counter (slice 5.2)', () => {
  it('5.2.1 renders an unchecked checkbox for a new (active) todo', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'buy milk');
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('5.2.2 toggles a todo between active and completed on checkbox click', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'buy milk');
    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it('5.2.3 marks a completed todo with the strikethrough modifier', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'buy milk');
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByText('buy milk').closest('li')).toHaveClass('todo--completed');
  });

  it('5.2.4 toggling one todo does not change the others', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'first');
    await addItem(user, 'second'); // newest first → [second, first]
    await user.click(screen.getAllByRole('checkbox')[0]); // toggle 'second'
    expect(screen.getByText('second').closest('li')).toHaveClass('todo--completed');
    expect(screen.getByText('first').closest('li')).not.toHaveClass('todo--completed');
  });

  it('5.2.5 shows an active count that updates on add and on toggle', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'a');
    await addItem(user, 'b');
    expect(screen.getByText(/2 items left/i)).toBeInTheDocument();
    await user.click(screen.getAllByRole('checkbox')[0]);
    expect(screen.getByText(/1 item left/i)).toBeInTheDocument();
  });

  it('5.2.6 uses singular grammar for exactly one active item', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'only one');
    expect(screen.getByText(/^\s*1 item left\s*$/i)).toBeInTheDocument();
  });
});
