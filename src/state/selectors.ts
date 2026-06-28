import type { Todo, Filter } from './types';

/** The subset of todos visible under a given filter. Pure. */
export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  switch (filter) {
    case 'active':
      return todos.filter((todo) => !todo.completed);
    case 'completed':
      return todos.filter((todo) => todo.completed);
    case 'all':
    default:
      return todos;
  }
}

/** Invariant 4.2 — count of active (incomplete) todos, independent of any filter. */
export function activeCount(todos: Todo[]): number {
  return todos.filter((todo) => !todo.completed).length;
}
