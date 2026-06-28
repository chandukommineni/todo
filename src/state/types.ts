export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  /** Epoch ms the todo was created. Metadata; list order is maintained by insertion. */
  createdAt: number;
}

export type Filter = 'all' | 'active' | 'completed';

export type TodoAction =
  | { type: 'add'; id: string; title: string; createdAt: number }
  | { type: 'toggle'; id: string }
  | { type: 'delete'; id: string };
