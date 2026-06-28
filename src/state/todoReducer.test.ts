import { describe, it, expect } from 'vitest';
import { todoReducer, addTodo, toggleTodo, deleteTodo } from './todoReducer';
import type { Todo } from './types';

const makeTodo = (over: Partial<Todo> = {}): Todo => ({
  id: over.id ?? 'id-1',
  title: over.title ?? 'task',
  completed: over.completed ?? false,
  createdAt: over.createdAt ?? 1,
});

describe('todoReducer — add (slice 5.1)', () => {
  it('5.1.2 adds a new active todo', () => {
    const next = todoReducer([], { type: 'add', id: 'a', title: 'buy milk', createdAt: 1 });
    expect(next).toHaveLength(1);
    expect(next[0]).toMatchObject({ id: 'a', title: 'buy milk', completed: false });
  });

  it('4.1 prepends new todos so the newest is first', () => {
    const first = todoReducer([], { type: 'add', id: 'a', title: 'first', createdAt: 1 });
    const second = todoReducer(first, { type: 'add', id: 'b', title: 'second', createdAt: 2 });
    expect(second.map((t) => t.title)).toEqual(['second', 'first']);
  });

  it('4.3 rejects an empty or whitespace-only title without mutating state', () => {
    const state = [makeTodo()];
    expect(todoReducer(state, { type: 'add', id: 'x', title: '   ', createdAt: 2 })).toBe(state);
    expect(todoReducer(state, { type: 'add', id: 'x', title: '', createdAt: 2 })).toBe(state);
  });

  it('4.3 trims surrounding whitespace from the stored title', () => {
    const next = todoReducer([], { type: 'add', id: 'a', title: '  hello  ', createdAt: 1 });
    expect(next[0].title).toBe('hello');
  });

  it('does not mutate the input array', () => {
    const state: Todo[] = [];
    todoReducer(state, { type: 'add', id: 'a', title: 'x', createdAt: 1 });
    expect(state).toHaveLength(0);
  });

  it('addTodo builds an add action with a generated id and timestamp', () => {
    const action = addTodo('write tests');
    expect(action.type).toBe('add');
    if (action.type !== 'add') throw new Error('unreachable');
    expect(action.title).toBe('write tests');
    expect(action.id).toBeTruthy();
    expect(typeof action.createdAt).toBe('number');
  });
});

describe('todoReducer — toggle (slice 5.2)', () => {
  const seed: Todo[] = [
    makeTodo({ id: 'a', title: 'first', completed: false }),
    makeTodo({ id: 'b', title: 'second', completed: false }),
  ];

  it('5.2.2 flips the completed flag of the matching todo', () => {
    const next = todoReducer(seed, { type: 'toggle', id: 'a' });
    expect(next.find((t) => t.id === 'a')?.completed).toBe(true);
    const back = todoReducer(next, { type: 'toggle', id: 'a' });
    expect(back.find((t) => t.id === 'a')?.completed).toBe(false);
  });

  it('4.4 toggles only the matching todo, leaving others unchanged', () => {
    const next = todoReducer(seed, { type: 'toggle', id: 'a' });
    expect(next.find((t) => t.id === 'b')?.completed).toBe(false);
  });

  it('is a no-op for an unknown id', () => {
    const next = todoReducer(seed, { type: 'toggle', id: 'missing' });
    expect(next.map((t) => t.completed)).toEqual([false, false]);
  });

  it('toggleTodo builds a toggle action', () => {
    expect(toggleTodo('a')).toEqual({ type: 'toggle', id: 'a' });
  });
});

describe('todoReducer — delete (slice 5.3)', () => {
  const seed: Todo[] = [
    makeTodo({ id: 'a', title: 'first' }),
    makeTodo({ id: 'b', title: 'second' }),
  ];

  it('5.3.2 removes only the matching todo', () => {
    const next = todoReducer(seed, { type: 'delete', id: 'a' });
    expect(next.map((t) => t.id)).toEqual(['b']);
  });

  it('is a no-op for an unknown id', () => {
    const next = todoReducer(seed, { type: 'delete', id: 'missing' });
    expect(next.map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('does not mutate the input array', () => {
    todoReducer(seed, { type: 'delete', id: 'a' });
    expect(seed.map((t) => t.id)).toEqual(['a', 'b']);
  });

  it('deleteTodo builds a delete action', () => {
    expect(deleteTodo('a')).toEqual({ type: 'delete', id: 'a' });
  });
});
