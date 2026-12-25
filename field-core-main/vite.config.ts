import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Supabase integration injects NEXT_PUBLIC_* public keys; expose them alongside VITE_*.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // v0 preview proxies requests through per-session *.v0.build hostnames.
    allowedHosts: ['.v0.build'],
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
