import { describe, it, expect } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';

function getInput(): HTMLElement {
  return screen.getByRole('textbox', { name: /new todo/i });
}

async function addItem(user: UserEvent, text: string): Promise<void> {
  await user.type(getInput(), `${text}{Enter}`);
}

describe('App — capture and list (slice 5.1)', () => {
  it('5.1.1 renders the shell: heading, focused input, and Add button', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: /my todos/i })).toBeInTheDocument();
    const input = getInput();
    expect(input).toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('5.1.6 shows an empty-state message when there are no todos', () => {
    renderApp();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('5.1.2 creates a new todo on Enter', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'buy milk');
    expect(screen.getByText('buy milk')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('5.1.2 creates a new todo when the Add button is clicked', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(getInput(), 'call dentist');
    await user.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByText('call dentist')).toBeInTheDocument();
  });

  it('5.1.3 shows the newest todo at the top of the list', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'first');
    await addItem(user, 'second');
    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('second')).toBeInTheDocument();
    expect(within(items[1]).getByText('first')).toBeInTheDocument();
  });

  it('5.1.4 rejects empty or whitespace-only input', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, '   ');
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
  });

  it('5.1.5 clears and refocuses the input after a successful add', async () => {
    const user = userEvent.setup();
    renderApp();
    const input = getInput();
    await user.type(input, 'a task{Enter}');
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });
});
