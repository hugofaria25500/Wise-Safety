import { expect, test } from '@playwright/test';

// The router's inline scripts run only thanks to the per-request CSP nonce (ADR 0014).
test('pages run under the CSP with a fresh nonce on every request', async ({ page, request }) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(message.text());
  });

  await page.goto('/login');
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible(); // hydrated
  expect(violations).toEqual([]);

  const nonces = await Promise.all(
    [1, 2].map(async () => {
      const response = await request.get('/login');
      const csp = response.headers()['content-security-policy'] ?? '';
      const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
      expect(await response.text()).toContain(`nonce="${nonce ?? 'missing'}"`);
      return nonce;
    }),
  );
  expect(nonces[0]).not.toEqual(nonces[1]);
});

// The admin form reads a chosen video's length through a blob: URL; without this it fails with "unreadable".
test('the CSP lets the browser open a chosen video file to read its length', async ({
  request,
}) => {
  const response = await request.get('/login');
  const csp = response.headers()['content-security-policy'] ?? '';
  const mediaSrc = /media-src ([^;]+)/.exec(csp)?.[1] ?? '';
  expect(mediaSrc.split(' ')).toContain('blob:');
});
