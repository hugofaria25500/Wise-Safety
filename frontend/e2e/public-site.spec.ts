import { expect, test } from '@playwright/test';

test('a visitor lands on the Portuguese home page and goes to the Training login', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page).toHaveURL(/\/pt$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Segurança para os lugares e momentos que reúnem pessoas',
  );

  await page
    .getByRole('navigation', { name: 'Idioma' })
    .first()
    .getByRole('link', { name: 'English' })
    .click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Safety for the places and moments that bring people together',
  );

  await page.getByRole('link', { name: 'Training', exact: true }).first().click();
  await expect(page).toHaveURL(/\/login\?redirect=%2Fformacao$/);
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

// Search engines and link previews read the HTML as served, without running JavaScript.
test('public pages are served as full HTML with their meta tags', async ({ request }) => {
  const response = await request.get('/en');
  const html = await response.text();

  expect(response.status()).toBe(200);
  expect(html).toContain('<html lang="en"');
  expect(html).toContain('<title>WiseSafety | Safety for events and buildings</title>');
  expect(html).toContain('Safety for the places and moments that bring people together</h1>');
  expect(html).toMatch(/rel="alternate" hrefLang="pt-PT" href="[^"]+\/pt"/);
  expect(html).toContain('property="og:image"');
  expect(html).toContain('"@type":"Organization"');
});

test('old and root URLs redirect to the right language', async ({ request }) => {
  const root = await request.get('/', { maxRedirects: 0 });
  expect(root.status()).toBe(302);
  expect(root.headers().location).toBe('/pt');

  const spanish = await request.get('/es/servicios?utm_source=x', { maxRedirects: 0 });
  expect(spanish.status()).toBe(301);
  expect(spanish.headers().location).toBe('/en/servicios?utm_source=x');
});

test('robots.txt keeps the private areas out of search engines', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();

  expect(robots).toContain('Disallow: /formacao');
  expect(robots).toContain('Disallow: /admin');
});
