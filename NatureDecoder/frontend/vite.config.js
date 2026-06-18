import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    open: true
  },
  // Ensure .env variables starting with VITE_ are loaded
  envPrefix: 'VITE_'
});
