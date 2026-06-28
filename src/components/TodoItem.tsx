import type { Todo } from '../state/types';

export function TodoItem({ todo }: { todo: Todo }) {
  return (
    <li className="todo">
      <span className="todo__title">{todo.title}</span>
    </li>
  );
}
