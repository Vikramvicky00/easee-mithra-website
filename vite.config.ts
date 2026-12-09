import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5050',
        changeOrigin: true
      },
      '/v1': {
        target: 'http://localhost:5050',
        changeOrigin: true
      },
      '/ws': {
        target: 'ws://localhost:5050',
        ws: true
      }
    }
  }
});
