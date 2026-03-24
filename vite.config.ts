import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const supabaseUrl = env.VITE_SUPABASE_URL ?? '';

  return {
    plugins: [react(), tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('@supabase')) return 'supabase';
            if (id.includes('lucide-react') || id.includes('motion') || id.includes('ogl')) return 'ui-vendor';
            if (id.includes('react')) return 'react-vendor';
            return 'vendor';
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify - file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Raise Node.js HTTP header limit from 8KB → 64KB so the Vite proxy can
      // forward Supabase JWT tokens (which can exceed 8KB) without returning 431.
      maxHeaderSize: 65536,

      proxy: supabaseUrl
        ? {
            // Proxy all Supabase REST + Auth requests through Vite's Node.js server.
            // This forces HTTP/1.1 between Vite → Supabase, bypassing the Chrome/Kong
            // HTTP/2 GOAWAY race that causes ERR_CONNECTION_CLOSED on authenticated
            // REST calls after unauthenticated ones share the same H2 session.
            '/rest/v1': {
              target: supabaseUrl,
              changeOrigin: true,
              secure: true,
            },
            '/auth/v1': {
              target: supabaseUrl,
              changeOrigin: true,
              secure: true,
            },
            '/realtime/v1': {
              target: supabaseUrl.replace('https://', 'wss://'),
              changeOrigin: true,
              ws: true,
            },
            '/storage/v1': {
              target: supabaseUrl,
              changeOrigin: true,
              secure: true,
            },
          }
        : undefined,
    },
  };
});

