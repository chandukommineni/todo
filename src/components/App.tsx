import { useTodos } from '../state/TodoProvider';
import { AddTodo } from './AddTodo';
import { TodoList } from './TodoList';
import { EmptyState } from './EmptyState';
import { Footer } from './Footer';

export function App() {
  const todos = useTodos();
  const hasTodos = todos.length > 0;

  return (
    <main className="app">
      <h1 className="app__title">my todos</h1>
      <AddTodo />
      {hasTodos ? <TodoList todos={todos} /> : <EmptyState />}
      {hasTodos && <Footer />}
    </main>
  );
}
