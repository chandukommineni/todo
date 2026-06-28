import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TodoProvider } from '../state/TodoProvider';
import { App } from './App';
import { addItem } from '../test/helpers';
import { STORAGE_KEY } from '../state/persistence/storage';

function mountApp() {
  return render(
    <TodoProvider>
      <App />
    </TodoProvider>,
  );
}

describe('Persistence across reload (slice 5.5)', () => {
  beforeEach(() => localStorage.clear());

  it('5.5.1 persists todos to storage when the collection changes', async () => {
    const user = userEvent.setup();
    mountApp();
    await addItem(user, 'buy milk');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('buy milk');
  });

  it('5.5.3 a full reload (remount) preserves todos, order, and completed state', async () => {
    const user = userEvent.setup();
    const first = mountApp();
    await addItem(user, 'first');
    await addItem(user, 'second'); // newest-first → [second, first]
    await user.click(screen.getByRole('checkbox', { name: /mark "first" complete/i }));
    first.unmount();

    // Simulate a full page reload: a fresh mount reads from storage.
    mountApp();
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('second');
    expect(items[1]).toHaveTextContent('first');
    expect(screen.getByText('first').closest('li')).toHaveClass('todo--completed');
  });

  it('5.5.2 / 5.5.4 starts empty when stored data is corrupt', () => {
    localStorage.setItem(STORAGE_KEY, 'corrupt{');
    mountApp();
    expect(screen.getByText(/nothing here yet/i)).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
