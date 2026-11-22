import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH lo define el workflow de GitHub Pages (p. ej. "/nombre-del-repo/").
// En local queda en "/".
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  server: { host: true, port: 5173 },
});
