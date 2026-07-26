/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiOrigin = (() => {
    try {
      return new URL(env.VITE_API_URL ?? 'http://localhost:3001').origin;
    } catch {
      return undefined;
    }
  })();

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        // Service worker only in built/preview output — avoids caching confusion in `vite dev`.
        devOptions: { enabled: false },
        includeAssets: ['amalogo.png'],
        manifest: {
          name: 'Amakan',
          short_name: 'Amakan',
          description: 'Track your made-to-order business — negotiation, production, and payment in one record.',
          theme_color: '#C1623A',
          background_color: '#FAF6EF',
          display: 'standalone',
          start_url: '/orders',
          icons: [{ src: '/amalogo.png', sizes: '480x480', type: 'image/png', purpose: 'any' }],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,ico}'],
          // API responses change constantly (orders, schedule) — always try the network
          // first so the app shell can still boot offline, but data is never stale-served
          // when a connection is available.
          runtimeCaching: apiOrigin
            ? [
                {
                  urlPattern: ({ url }: { url: URL }) => url.origin === apiOrigin,
                  handler: 'NetworkFirst',
                  options: {
                    cacheName: 'amakan-api-cache',
                    networkTimeoutSeconds: 5,
                    cacheableResponse: { statuses: [0, 200] },
                  },
                },
              ]
            : [],
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
    },
  };
});
