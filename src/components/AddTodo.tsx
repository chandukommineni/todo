import { useRef, useState, type FormEvent } from 'react';
import { addTodo } from '../state/todoReducer';
import { useTodoDispatch } from '../state/TodoProvider';

export function AddTodo() {
  const dispatch = useTodoDispatch();
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const title = value.trim();
    if (title === '') return; // boundary guard; reducer also enforces invariant 4.3
    dispatch(addTodo(title));
    setValue('');
    inputRef.current?.focus();
  }

  return (
    <form className="add-todo" onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        className="add-todo__input"
        type="text"
        placeholder="What needs doing?"
        aria-label="New todo"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        autoFocus
      />
      <button type="submit" className="add-todo__button">
        Add
      </button>
    </form>
  );
}
