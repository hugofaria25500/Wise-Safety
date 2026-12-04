import { test as base, expect, type Page } from '@playwright/test';

export type TestUser = { email: string; password: string; displayName: string };

/** A brand-new user per test: tests never share data, so they can run in parallel. */
export function newUser(): TestUser {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return { email: `e2e-${id}@example.com`, password: 'Password123!', displayName: `E2E ${id}` };
}

/** Registers through the API. The refresh cookie lands in the page's browser context. */
export async function registerViaApi(page: Page, user: TestUser): Promise<void> {
  const response = await page.request.post('/api/v1/auth/register', { data: user });
  expect(response.status()).toBe(201);
}

type Fixtures = { user: TestUser; signedInPage: Page };

export const test = base.extend<Fixtures>({
  user: async ({}, use) => {
    await use(newUser());
  },
  // A page already logged in as `user` and showing the training home.
  signedInPage: async ({ page, user }, use) => {
    await registerViaApi(page, user);
    await page.goto('/formacao');
    await expect(page.getByRole('heading', { name: 'My courses', level: 1 })).toBeVisible();
    await use(page);
  },
});

export { expect };
