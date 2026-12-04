import { defineConfig } from 'orval';

/**
 * Generates typed API functions + TanStack Query hooks from the backend contract.
 * Run `pnpm api:generate` after the contract changes (see /sync-api).
 */
export default defineConfig({
  api: {
    input: '../docs/api/openapi.json',
    output: {
      target: 'src/api/generated',
      schemas: 'src/api/generated/model',
      mode: 'tags-split',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      formatter: 'prettier',
      override: {
        // Every request goes through our client: auth header, token refresh, errors.
        mutator: { path: 'src/api/http-client.ts', name: 'httpClient' },
        fetch: { includeHttpResponseReturnType: false },
      },
    },
  },
});
