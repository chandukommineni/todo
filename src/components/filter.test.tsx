import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';
import { addItem } from '../test/helpers';

const filterButton = (name: 'All' | 'Active' | 'Completed') =>
  screen.getByRole('button', { name: new RegExp(`^${name}$`, 'i') });

async function completeItem(user: UserEvent, title: string): Promise<void> {
  await user.click(
    screen.getByRole('checkbox', { name: new RegExp(`mark "${title}" complete`, 'i') }),
  );
}

describe('Filter All/Active/Completed (slice 5.4)', () => {
  it('5.4.1 shows All/Active/Completed with All selected by default', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'a');
    expect(filterButton('All')).toBeInTheDocument();
    expect(filterButton('Active')).toBeInTheDocument();
    expect(filterButton('Completed')).toBeInTheDocument();
    expect(filterButton('All')).toHaveAttribute('aria-pressed', 'true');
  });

  it('5.4.2 Active shows only incomplete todos', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'active-one');
    await addItem(user, 'done-one');
    await completeItem(user, 'done-one');
    await user.click(filterButton('Active'));
    expect(screen.getByText('active-one')).toBeInTheDocument();
    expect(screen.queryByText('done-one')).not.toBeInTheDocument();
  });

  it('5.4.3 Completed shows only completed todos', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'active-one');
    await addItem(user, 'done-one');
    await completeItem(user, 'done-one');
    await user.click(filterButton('Completed'));
    expect(screen.getByText('done-one')).toBeInTheDocument();
    expect(screen.queryByText('active-one')).not.toBeInTheDocument();
  });

  it('5.4.4 All shows every todo', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'active-one');
    await addItem(user, 'done-one');
    await completeItem(user, 'done-one');
    await user.click(filterButton('Active'));
    await user.click(filterButton('All'));
    expect(screen.getByText('active-one')).toBeInTheDocument();
    expect(screen.getByText('done-one')).toBeInTheDocument();
  });

  it('5.4.5 keeps the active count independent of the selected filter', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'a');
    await addItem(user, 'b');
    await addItem(user, 'c');
    await completeItem(user, 'c');
    expect(screen.getByText(/2 items left/i)).toBeInTheDocument();
    await user.click(filterButton('Completed'));
    expect(screen.getByText(/2 items left/i)).toBeInTheDocument();
  });

  it('5.4.6 visually indicates and exposes the selected filter', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'a');
    await user.click(filterButton('Active'));
    expect(filterButton('Active')).toHaveClass('filter--active');
    expect(filterButton('Active')).toHaveAttribute('aria-pressed', 'true');
    expect(filterButton('All')).toHaveAttribute('aria-pressed', 'false');
  });

  it('5.4.7 shows a filter-aware empty state, distinct from the no-todos message', async () => {
    const user = userEvent.setup();
    renderApp();
    await addItem(user, 'a'); // active; nothing completed
    await user.click(filterButton('Completed'));
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(screen.getByText(/no completed tasks yet/i)).toBeInTheDocument();
    expect(screen.queryByText(/nothing here yet/i)).not.toBeInTheDocument();
  });
});
