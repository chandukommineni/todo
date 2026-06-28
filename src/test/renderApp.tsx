import { render } from '@testing-library/react';
import { TodoProvider } from '../state/TodoProvider';
import { App } from '../components/App';

/** Renders the full app inside its provider — the outside-in test entry point. */
export function renderApp() {
  return render(
    <TodoProvider>
      <App />
    </TodoProvider>,
  );
}
