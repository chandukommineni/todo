import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadTodos, saveTodos, STORAGE_KEY, SCHEMA_VERSION } from './storage';
import type { Todo } from '../types';

const sample: Todo[] = [{ id: 'a', title: 'task', completed: false, createdAt: 1 }];

describe('persistence storage (slice 5.5)', () => {
  beforeEach(() => localStorage.clear());

  it('5.5.1 saveTodos writes a versioned blob', () => {
    saveTodos(sample);
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw as string)).toEqual({ version: SCHEMA_VERSION, todos: sample });
  });

  it('5.5.2 loadTodos round-trips saved todos', () => {
    saveTodos(sample);
    expect(loadTodos()).toEqual(sample);
  });

  it('5.5.4 returns an empty list when nothing is stored', () => {
    expect(loadTodos()).toEqual([]);
  });

  it('5.5.4 returns an empty list for unparseable data', () => {
    localStorage.setItem(STORAGE_KEY, 'not json{');
    expect(loadTodos()).toEqual([]);
  });

  it('5.5.4 returns an empty list for an unrecognized version', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 999, todos: sample }));
    expect(loadTodos()).toEqual([]);
  });

  it('5.5.4 drops malformed todo entries', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, todos: [{ id: 'x' }, sample[0]] }),
    );
    expect(loadTodos()).toEqual(sample);
  });

  it('5.5.5 does not throw when a storage write fails', () => {
    const spy = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('QuotaExceeded');
      });
    try {
      expect(() => saveTodos(sample)).not.toThrow();
    } finally {
      spy.mockRestore();
    }
  });
});
