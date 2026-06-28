import { describe, it, expect } from 'vitest';
import { filterTodos, activeCount } from './selectors';
import type { Todo } from './types';

const todos: Todo[] = [
  { id: 'a', title: 'a', completed: false, createdAt: 1 },
  { id: 'b', title: 'b', completed: true, createdAt: 2 },
];

describe('selectors (slice 5.4)', () => {
  it('5.4.4 filterTodos "all" returns everything', () => {
    expect(filterTodos(todos, 'all').map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('5.4.2 filterTodos "active" returns only incomplete', () => {
    expect(filterTodos(todos, 'active').map((t) => t.id)).toEqual(['a']);
  });

  it('5.4.3 filterTodos "completed" returns only completed', () => {
    expect(filterTodos(todos, 'completed').map((t) => t.id)).toEqual(['b']);
  });

  it('4.2 activeCount counts only incomplete todos', () => {
    expect(activeCount(todos)).toBe(1);
  });
});
