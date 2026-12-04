import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@datashadow/design-system/tokens.css';
import './styles/app.css';
import { App } from './App.js';

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration failure does not block interactive operation
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
