import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Todo, TodoAction } from './types';
import { todoReducer } from './todoReducer';
import { loadTodos, saveTodos } from './persistence/storage';

const TodosContext = createContext<Todo[] | null>(null);
const TodoDispatchContext = createContext<Dispatch<TodoAction> | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  // Lazy init rehydrates from storage; the effect mirrors every change back.
  const [todos, dispatch] = useReducer(todoReducer, [] as Todo[], loadTodos);

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  return (
    <TodosContext.Provider value={todos}>
      <TodoDispatchContext.Provider value={dispatch}>
        {children}
      </TodoDispatchContext.Provider>
    </TodosContext.Provider>
  );
}

export function useTodos(): Todo[] {
  const todos = useContext(TodosContext);
  if (todos === null) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return todos;
}

export function useTodoDispatch(): Dispatch<TodoAction> {
  const dispatch = useContext(TodoDispatchContext);
  if (dispatch === null) {
    throw new Error('useTodoDispatch must be used within a TodoProvider');
  }
  return dispatch;
}
