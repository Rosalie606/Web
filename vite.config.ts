import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { home: fileURLToPath(new URL('./index.html', import.meta.url)), ev: fileURLToPath(new URL('./ev-charging/index.html', import.meta.url)), pallet: fileURLToPath(new URL('./mdi-molded-pallet/index.html', import.meta.url)) } } },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
