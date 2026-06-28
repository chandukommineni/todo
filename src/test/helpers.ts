import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

export function getInput(): HTMLElement {
  return screen.getByRole('textbox', { name: /new todo/i });
}

/** Types `text` into the new-todo input and submits with Enter. */
export async function addItem(user: UserEvent, text: string): Promise<void> {
  await user.type(getInput(), `${text}{Enter}`);
}
