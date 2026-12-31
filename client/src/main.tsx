import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/baloo-2/400.css';
import '@fontsource/baloo-2/700.css';
import './index.css';
import Site from './components/Site';

createRoot(document.getElementById('root')!).render(<StrictMode><Site /></StrictMode>);
