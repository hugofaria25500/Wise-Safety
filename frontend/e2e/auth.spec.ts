import { expect, newUser, registerViaApi, test } from './fixtures';

test('a new user registers and lands on an empty courses page', async ({ page }) => {
  const user = newUser();

  await page.goto('/register');
  await page.getByLabel('Name').fill(user.displayName);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password', { exact: true }).fill(user.password);
  await page.getByLabel('Confirm password').fill(user.password);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/formacao$/);
  await expect(page.getByRole('link', { name: 'Segurança contra incêndio' }).first()).toBeVisible();
});

test('a user logs in, stays logged in after a reload, and logs out', async ({ page }) => {
  const user = newUser();
  await registerViaApi(page, user);
  await page.context().clearCookies(); // start logged out

  await page.goto('/formacao');
  await expect(page).toHaveURL(/\/login/); // protected page redirects
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'My courses', level: 1 })).toBeVisible();

  // The access token lives in memory only; the httpOnly refresh cookie restores the session.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'My courses', level: 1 })).toBeVisible();

  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.goto('/formacao');
  await expect(page).toHaveURL(/\/login/);
});

test('wrong credentials show a generic error', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('nobody@example.com');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('alert')).toHaveText('Wrong email or password.');
  await expect(page).toHaveURL(/\/login/);
});

test.describe('with a Portuguese browser', () => {
  test.use({ locale: 'pt-PT' });

  // Regression: pt-PT (the default language) once rendered raw translation keys.
  test('the login page is in Portuguese', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Bem-vindo de volta' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Iniciar sessão' })).toBeVisible();
  });
});
