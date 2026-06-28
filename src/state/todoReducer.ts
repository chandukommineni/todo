import type { Todo, TodoAction } from './types';

/**
 * The single source of truth for the todo collection. Pure: same input → same
 * output, no side effects. Every invariant on the collection is enforced here.
 */
export function todoReducer(state: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'add': {
      // Invariant 4.3 — non-empty title; a blank add never mutates state.
      const title = action.title.trim();
      if (title === '') return state;
      const todo: Todo = {
        id: action.id,
        title,
        completed: false,
        createdAt: action.createdAt,
      };
      // Invariant 4.1 — newest first.
      return [todo, ...state];
    }
    case 'toggle': {
      // Invariant 4.4 — affects exactly the matching todo.
      return state.map((todo) =>
        todo.id === action.id ? { ...todo, completed: !todo.completed } : todo,
      );
    }
    case 'delete': {
      // Invariant 4.4 — removes exactly the matching todo.
      return state.filter((todo) => todo.id !== action.id);
    }
    default:
      return state;
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Action creator: builds an `add` action with a fresh id and timestamp. */
export function addTodo(title: string): TodoAction {
  return { type: 'add', id: generateId(), title, createdAt: Date.now() };
}

export function toggleTodo(id: string): TodoAction {
  return { type: 'toggle', id };
}

export function deleteTodo(id: string): TodoAction {
  return { type: 'delete', id };
}
