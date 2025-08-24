import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,          // allows network access
    port: 5173,
    strictPort: false,
    hmr: {
      host: '127.0.0.1', // fix for Ngrok
    },
    watch: {
      usePolling: true,
    },
    allowedHosts: [
      'localhost',
      '.ngrok-free.app',   // allow all Ngrok subdomains
    ],
  },
});
