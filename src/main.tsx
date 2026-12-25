import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Deter casual copying while preserving editing menus for form fields.
document.addEventListener('contextmenu', (event) => {
  const target = event.target;
  if (target instanceof HTMLElement &&
      (target.isContentEditable || target.matches('input, textarea'))) return;
  event.preventDefault();
}, true);

document.addEventListener('dragstart', (event) => {
  if (event.target instanceof HTMLImageElement) event.preventDefault();
}, true);

document.querySelectorAll('[data-prerender]').forEach(node=>node.remove());
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
import './studio.css';

import './journal.css';

import './reviews.css';
import './backgrounds.css';

import './page-themes.css';
import './components/layout/procession.css';
