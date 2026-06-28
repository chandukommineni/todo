import { useTodos } from '../state/TodoProvider';

export function Footer() {
  const todos = useTodos();
  // Invariant 4.2 — always the count of active todos, independent of any filter.
  const activeCount = todos.filter((todo) => !todo.completed).length;

  return (
    <footer className="footer">
      <span className="footer__count">
        {activeCount} {activeCount === 1 ? 'item' : 'items'} left
      </span>
    </footer>
  );
}
