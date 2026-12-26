import React from 'react';
import ReactDOM from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './index.css';
import App from './App';

const isOfflineStandalone =
  typeof window !== 'undefined' &&
  (Boolean((window as unknown as { __MOLSIM_OFFLINE__?: boolean }).__MOLSIM_OFFLINE__) ||
    window.location.protocol === 'file:' ||
    window.location.protocol === 'content:');

if (
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  !isOfflineStandalone &&
  (window.location.protocol === 'https:' || window.location.hostname === 'localhost')
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // ignore SW registration failure in restricted environments
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
