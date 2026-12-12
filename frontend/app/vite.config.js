import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // No GitHub Pages o site fica em /<nome-do-repo>/; localmente continua em /
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
});
