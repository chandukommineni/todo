import { describe, it, expect } from 'vitest';
import { todoReducer, addTodo } from './todoReducer';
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
