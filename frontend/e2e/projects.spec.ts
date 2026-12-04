import { type Page } from '@playwright/test';
import { expect, newUser, registerViaApi, test } from './fixtures';

// The header button; an empty list shows a second 'New project' button in the empty state.
function newProjectButton(page: Page) {
  return page.getByRole('button', { name: 'New project' }).first();
}

async function createProject(page: Page, name: string, description?: string) {
  await newProjectButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'New project' });
  await dialog.getByLabel('Name').fill(name);
  if (description) await dialog.getByLabel('Description').fill(description);
  await dialog.getByRole('button', { name: 'Save' }).click();
  await expect(dialog).toBeHidden();
}

function card(page: Page, name: string) {
  return page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, level: 3 }) });
}

async function openActions(page: Page, name: string) {
  await page.getByRole('button', { name: `Actions for ${name}` }).click();
}

test('create, edit, archive and delete a project', async ({ signedInPage: page }) => {
  await createProject(page, 'Website', 'Company site');
  await expect(card(page, 'Website')).toContainText('Company site');
  await expect(card(page, 'Website')).toContainText('Active');

  await openActions(page, 'Website');
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  const editDialog = page.getByRole('dialog', { name: 'Edit project' });
  await editDialog.getByLabel('Name').fill('Website v2');
  await editDialog.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'Website v2', level: 3 })).toBeVisible();

  await openActions(page, 'Website v2');
  await page.getByRole('menuitem', { name: 'Archive' }).click();
  await expect(card(page, 'Website v2')).toContainText('Archived');

  await openActions(page, 'Website v2');
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete project' }).click();
  await expect(page.getByText('No projects yet')).toBeVisible();
});

test('a duplicate name is rejected by the server', async ({ signedInPage: page }) => {
  await createProject(page, 'Website');

  await newProjectButton(page).click();
  const dialog = page.getByRole('dialog', { name: 'New project' });
  await dialog.getByLabel('Name').fill('website');
  await dialog.getByRole('button', { name: 'Save' }).click();

  await expect(dialog.getByText('You already have a project with this name.')).toBeVisible();
});

test('search filters the list and is kept in the URL', async ({ signedInPage: page }) => {
  await createProject(page, 'Website');
  await createProject(page, 'Mobile app');

  await page.getByLabel('Search projects').fill('web');

  await expect(page).toHaveURL(/q=web/);
  await expect(page.getByRole('heading', { name: 'Website', level: 3 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Mobile app', level: 3 })).toBeHidden();

  await page.reload();
  await expect(page.getByLabel('Search projects')).toHaveValue('web');
  await expect(page.getByRole('heading', { name: 'Mobile app', level: 3 })).toBeHidden();
});

test('users only see their own projects', async ({ signedInPage: page, browser }) => {
  await createProject(page, 'Private plan');

  // A second, separate browser session with another user.
  const otherContext = await browser.newContext({ locale: 'en-US' });
  const other = await otherContext.newPage();
  await registerViaApi(other, newUser());
  await other.goto('/projects');

  await expect(other.getByText('No projects yet')).toBeVisible();
  await otherContext.close();
});
