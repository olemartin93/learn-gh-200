import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import App from './App';
import { ProgressProvider } from './lib/ProgressContext';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element missing');

// Ask the browser to keep our offline data (helps on mobile where storage can be evicted).
// Older browsers (and non-secure contexts) do not have navigator.storage.
const storageManager = navigator.storage as StorageManager | undefined;
if (typeof storageManager?.persist === 'function') void storageManager.persist();

createRoot(root).render(
  <StrictMode>
    <HashRouter>
      <ProgressProvider>
        <App />
      </ProgressProvider>
    </HashRouter>
  </StrictMode>,
);
