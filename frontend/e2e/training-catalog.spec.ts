import { expect, test } from './fixtures';

// The seeded admin (DevDataSeeder, dev profile).
const ADMIN = { email: 'admin@example.com', password: 'Password123!' };

test('an admin builds a category with a module and a lesson, then removes them', async ({
  page,
}) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const moduleTitle = `E2E Module ${suffix}`;
  const categoryTitle = `E2E Category ${suffix}`;
  const lessonTitle = `E2E Lesson ${suffix}`;

  await page.goto('/login');
  await page.getByLabel('Email').fill(ADMIN.email);
  await page.getByLabel('Password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Administration', level: 1 })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Administration sections' })
    .getByRole('link', { name: 'Courses' })
    .click();
  await expect(page.getByRole('heading', { name: 'Courses and modules', level: 1 })).toBeVisible();

  await page.getByRole('button', { name: 'New module' }).click();
  await page.getByRole('dialog').getByLabel('Title').fill(moduleTitle);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await page.getByRole('link', { name: moduleTitle }).click();

  await page.getByRole('button', { name: 'New lesson' }).click();
  await page.getByRole('dialog').getByLabel('Title').fill(lessonTitle);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(lessonTitle)).toBeVisible();

  await page.getByRole('link', { name: 'Back to courses' }).click();
  await page.getByRole('button', { name: 'New course' }).click();
  await page.getByRole('dialog').getByLabel('Title').fill(categoryTitle);
  await page
    .getByRole('dialog')
    .getByRole('combobox', { name: /modules/i })
    .click();
  await page.getByRole('option', { name: moduleTitle }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('cell', { name: categoryTitle, exact: true })).toBeVisible();

  await page.getByRole('button', { name: `Delete ${categoryTitle}` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('cell', { name: categoryTitle, exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: `Delete ${moduleTitle}` }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('link', { name: moduleTitle })).toHaveCount(0);
});
