import { useTodos } from '../state/TodoProvider';
import { AddTodo } from './AddTodo';
import { TodoList } from './TodoList';
import { EmptyState } from './EmptyState';

export function App() {
  const todos = useTodos();

  return (
    <main className="app">
      <h1 className="app__title">my todos</h1>
      <AddTodo />
      {todos.length === 0 ? <EmptyState /> : <TodoList todos={todos} />}
    </main>
  );
}
