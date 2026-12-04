import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against the real stack (nginx + Spring Boot + PostgreSQL).
 * Start it first: `docker compose up -d --build --wait` (repo root), then `pnpm e2e`.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // A flaky test is a bug (testing.md): no retries.
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
