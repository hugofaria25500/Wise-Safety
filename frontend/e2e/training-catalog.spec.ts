import { expect, test } from './fixtures';

// The seeded admin (DevDataSeeder, dev profile).
const ADMIN = { email: 'admin@example.com', password: 'Password123!' };

test('an admin builds a course with a module and a lesson, publishes it, then deletes it', async ({
  page,
}) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const courseTitle = `E2E Course ${suffix}`;
  const moduleTitle = `E2E Module ${suffix}`;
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
  await expect(page.getByRole('heading', { name: 'Courses', level: 1 })).toBeVisible();

  // A new course opens on its own page, where the whole course is built.
  await page.getByRole('button', { name: 'New course' }).click();
  await page.getByRole('dialog').getByLabel('Title').fill(courseTitle);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: courseTitle, level: 1 })).toBeVisible();

  await page.getByRole('button', { name: 'Add module' }).click();
  await page.getByRole('dialog').getByLabel('Title').fill(moduleTitle);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  const module = page.getByRole('article', { name: moduleTitle });
  await expect(module).toBeVisible();

  await module.getByRole('button', { name: `Add lesson to ${moduleTitle}` }).click();
  await page.getByRole('dialog').getByLabel('Title').fill(lessonTitle);
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await expect(module.getByText(lessonTitle)).toBeVisible();
  await expect(page.getByText('1 lesson has no video yet', { exact: false })).toBeVisible();

  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByRole('button', { name: 'Move to draft' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to courses' }).click();
  const card = page.getByRole('listitem').filter({ hasText: courseTitle });
  await expect(card.getByText('Published')).toBeVisible();
  await expect(card.getByText('1 module · 1 lesson')).toBeVisible();

  await card.getByRole('link', { name: courseTitle }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: 'Courses', level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: courseTitle })).toHaveCount(0);
});
