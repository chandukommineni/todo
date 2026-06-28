import { useState, type ReactNode } from 'react';
import type { Filter } from '../state/types';
import { useTodos } from '../state/TodoProvider';
import { filterTodos } from '../state/selectors';
import { AddTodo } from './AddTodo';
import { TodoList } from './TodoList';
import { EmptyState } from './EmptyState';
import { Footer } from './Footer';

function filterEmptyMessage(filter: Filter): string {
  switch (filter) {
    case 'active':
      return 'No active tasks — nicely done!';
    case 'completed':
      return 'No completed tasks yet.';
    default:
      return 'Nothing here yet — add your first task.';
  }
}

export function App() {
  const todos = useTodos();
  const [filter, setFilter] = useState<Filter>('all');
  const hasTodos = todos.length > 0;
  const visibleTodos = filterTodos(todos, filter);

  let body: ReactNode;
  if (!hasTodos) {
    body = <EmptyState />;
  } else if (visibleTodos.length === 0) {
    body = <EmptyState message={filterEmptyMessage(filter)} />;
  } else {
    body = <TodoList todos={visibleTodos} />;
  }

  return (
    <main className="app">
      <h1 className="app__title">my todos</h1>
      <AddTodo />
      {body}
      {hasTodos && <Footer filter={filter} onFilterChange={setFilter} />}
    </main>
  );
}
