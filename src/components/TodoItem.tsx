import type { Todo } from '../state/types';
import { toggleTodo, deleteTodo } from '../state/todoReducer';
import { useTodoDispatch } from '../state/TodoProvider';

export function TodoItem({ todo }: { todo: Todo }) {
  const dispatch = useTodoDispatch();
  const className = todo.completed ? 'todo todo--completed' : 'todo';

  return (
    <li className={className}>
      <input
        type="checkbox"
        className="todo__checkbox"
        checked={todo.completed}
        onChange={() => dispatch(toggleTodo(todo.id))}
        aria-label={
          todo.completed
            ? `Mark "${todo.title}" active`
            : `Mark "${todo.title}" complete`
        }
      />
      <span className="todo__title">{todo.title}</span>
      <button
        type="button"
        className="todo__delete"
        onClick={() => dispatch(deleteTodo(todo.id))}
        aria-label={`Delete ${todo.title}`}
      >
        ✕
      </button>
    </li>
  );
}
