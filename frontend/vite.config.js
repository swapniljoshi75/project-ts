import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Everything is bundled locally — the app makes no network requests at runtime.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, open: false },
});
