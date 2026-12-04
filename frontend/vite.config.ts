import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Production images must know their public address for canonical URLs and link previews.
if (process.env.NODE_ENV === 'production' && !process.env.VITE_SITE_URL) {
  console.warn(
    '[wise-safety] VITE_SITE_URL is not set: canonical and preview URLs will use http://localhost:3000.',
  );
}

// https://vite.dev/config/
export default defineConfig({
  // Vitest renders components directly, so it uses the plain React plugin instead of the router's.
  // The footer's copyright year, fixed at build time so prerendered HTML and hydration agree.
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  plugins: [tailwindcss(), process.env.VITEST ? react() : reactRouter()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  build: {
    // Never inline fonts as data: URIs: the CSP only allows fonts from our own origin.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
    rolldownOptions: {
      output: {
        // Libraries in separate long-lived chunks: the browser keeps them cached between deploys.
        codeSplitting: {
          groups: [
            // [\\/] matches both path separators (Windows and POSIX).
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            {
              name: 'ui',
              test: /node_modules[\\/](radix-ui|@radix-ui|lucide-react|sonner|@floating-ui)/,
            },
            {
              name: 'data',
              test: /node_modules[\\/](@tanstack|zod|i18next|react-i18next|react-hook-form)/,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    // The browser only talks to the Vite server; /api is forwarded to Spring Boot.
    // Same origin = the refresh-token cookie just works, no CORS in development.
    proxy: {
      '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:8080',
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    // Unit/component tests live next to the code; e2e/ is Playwright's (pnpm e2e).
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Node's fetch needs absolute URLs; the fake API (MSW) answers on any origin.
    env: { VITE_API_BASE_URL: 'http://localhost:3000' },
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      // 80% gate on logic (see .claude/rules/testing.md). UI is covered by component tests.
      include: [
        'src/api/http-client.ts',
        'src/api/api-error.ts',
        'src/lib/**/*.ts',
        'src/hooks/**/*.ts',
        'src/stores/**/*.ts',
        'src/features/**/hooks/**/*.ts',
        'src/features/**/schemas.ts',
      ],
      exclude: ['**/*.test.*'],
      thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
    },
  },
});
