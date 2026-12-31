import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-2/400.css';
import '@fontsource/baloo-2/700.css';
import './index.css';
import Site from './components/Site';

// Show a loader while any server request is running
const realFetch = window.fetch.bind(window);
let pending = 0;
window.fetch = async (...args) => {
  document.body.classList.toggle('loading', ++pending > 0);
  try {
    return await realFetch(...args);
  } finally {
    document.body.classList.toggle('loading', --pending > 0);
  }
};

createRoot(document.getElementById('root')!).render(<StrictMode><Site /></StrictMode>);
