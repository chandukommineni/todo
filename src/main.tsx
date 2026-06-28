import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TodoProvider } from './state/TodoProvider';
import { App } from './components/App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

createRoot(rootElement).render(
  <StrictMode>
    <TodoProvider>
      <App />
    </TodoProvider>
  </StrictMode>,
);
