import { expect, test } from './fixtures';

// The seeded admin (DevDataSeeder, dev profile) until invitations add an API to create admins.
const ADMIN = { email: 'admin@example.com', password: 'Password123!' };

test('an admin creates, renames and deletes an organization', async ({ page }) => {
  const name = `E2E Org ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  await page.goto('/login');
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Administration', level: 1 })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Administration sections' })
    .getByRole('link', { name: 'Organizations' })
    .click();
  await expect(page.getByRole('heading', { name: 'Organizations', level: 1 })).toBeVisible();

  await page.getByRole('button', { name: 'New organization' }).first().click();
  await page.getByRole('dialog').getByLabel('Name').fill(name);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await page.getByLabel('Search organizations').fill(name);
  await expect(page.getByRole('cell', { name, exact: true })).toBeVisible();

  await page.getByRole('button', { name: `Edit ${name}` }).click();
  await page.getByRole('dialog').getByLabel('Name').fill(`${name} renamed`);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: `${name} renamed`, exact: true })).toBeVisible();

  await page.getByRole('button', { name: `Delete ${name} renamed` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByText('Organization deleted.')).toBeVisible();
  await expect(page.getByRole('cell', { name: `${name} renamed`, exact: true })).toHaveCount(0);
});

test('a trainee cannot open the admin area', async ({ signedInPage: page }) => {
  await expect(page.getByRole('link', { name: 'Administration' })).toHaveCount(0);

  await page.goto('/admin/organizacoes');

  await expect(page).toHaveURL(/\/formacao$/);
});
