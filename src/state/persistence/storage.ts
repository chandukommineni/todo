import type { Todo } from '../types';

const STORAGE_KEY = 'todos';
const SCHEMA_VERSION = 1;

interface PersistedState {
  version: number;
  todos: Todo[];
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'number'
  );
}

/**
 * Reads persisted todos. Invariant 4.6 — absent, unparseable, or unknown-version
 * data degrades to an empty list rather than throwing.
 */
export function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<PersistedState> | null;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      parsed.version !== SCHEMA_VERSION ||
      !Array.isArray(parsed.todos)
    ) {
      return [];
    }
    return parsed.todos.filter(isTodo);
  } catch {
    return [];
  }
}

/**
 * Persists todos as a versioned blob. AC 5.5.5 — if storage is unavailable
 * (private mode) or a write fails (quota), degrade silently and keep running
 * in-memory for the session.
 */
export function saveTodos(todos: Todo[]): void {
  try {
    const blob: PersistedState = { version: SCHEMA_VERSION, todos };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blob));
  } catch {
    // Intentionally swallowed — persistence is best-effort.
  }
}

export { STORAGE_KEY, SCHEMA_VERSION };
