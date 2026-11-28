import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { startRemoteSync } from './services/remote';

// Sincroniza con la base de datos compartida si está configurada (si no, no hace nada).
startRemoteSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
