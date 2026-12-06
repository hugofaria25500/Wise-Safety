import { expect, test } from './fixtures';

// The dev stack runs with INVITATIONS_EMAIL_ENABLED=false (compose.yml): no email is sent and the
// invited account is active at once, with the dev default password.
const ADMIN = { email: 'admin@example.com', password: 'Password123!' };
const DEV_DEFAULT_PASSWORD = 'Password123!';

test('an admin creates access for someone, who can log in at once while emails are off', async ({
  page,
}) => {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;

  await page.goto('/login');
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('link', { name: 'Administration' }).click();
  await page
    .getByRole('navigation', { name: 'Administration sections' })
    .getByRole('link', { name: 'Users' })
    .click();

  await page.getByRole('button', { name: 'Invite user' }).click();
  await page.getByRole('dialog').getByLabel('Name', { exact: true }).fill('E2E Person');
  await page.getByRole('dialog').getByLabel('Email', { exact: true }).fill(email);
  await page.getByRole('dialog').getByRole('button', { name: 'Send invitation' }).click();
  await page.getByLabel('Search users').fill(email);
  await expect(
    page.getByRole('row', { name: new RegExp(email) }).getByText('Active'),
  ).toBeVisible();

  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(DEV_DEFAULT_PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'My courses', level: 1 })).toBeVisible();
});
