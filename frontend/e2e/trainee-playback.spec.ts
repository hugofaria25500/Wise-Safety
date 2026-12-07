import { expect, test } from './fixtures';

// The seeded admin (DevDataSeeder, dev profile).
const ADMIN = { email: 'admin@example.com', password: 'Password123!' };
const CONTENT = 'not really a video';

// Needs the real storage: the player streams from a presigned URL (CORS and CSP must allow it).
test('a trainee sees a published lesson, streams its video and keeps their progress', async ({
  request,
  signedInPage: page,
}) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const categoryTitle = `E2E Watch Category ${suffix}`;
  const lessonTitle = `E2E Watch Lesson ${suffix}`;

  const login = await request.post('/api/v1/auth/login', { data: ADMIN });
  const { accessToken } = (await login.json()) as { accessToken: string };
  const headers = { Authorization: `Bearer ${accessToken}` };

  const module = await request.post('/api/v1/admin/modules', {
    headers,
    data: { title: `E2E Watch Module ${suffix}`, description: '' },
  });
  const { id: moduleId } = (await module.json()) as { id: string };
  const lesson = await request.post(`/api/v1/admin/modules/${moduleId}/lessons`, {
    headers,
    data: { title: lessonTitle, description: '' },
  });
  const { id: lessonId } = (await lesson.json()) as { id: string };
  const started = await request.post(`/api/v1/admin/lessons/${lessonId}/video-upload`, {
    headers,
    data: { contentType: 'video/mp4', sizeBytes: CONTENT.length },
  });
  const target = (await started.json()) as { uploadUrl: string; key: string };
  const uploaded = await request.put(target.uploadUrl, {
    headers: { 'Content-Type': 'video/mp4' },
    data: CONTENT,
  });
  expect(uploaded.ok()).toBe(true);
  const completed = await request.post(`/api/v1/admin/lessons/${lessonId}/video-upload/complete`, {
    headers,
    data: { key: target.key, durationSeconds: 42 },
  });
  expect(completed.ok()).toBe(true);
  const category = await request.post('/api/v1/admin/categories', {
    headers,
    data: {
      title: categoryTitle,
      description: '',
      icon: 'FIRE',
      status: 'PUBLISHED',
      moduleIds: [moduleId],
    },
  });
  const { id: categoryId } = (await category.json()) as { id: string };

  try {
    await page.goto('/formacao');
    await expect(page.getByRole('link', { name: categoryTitle }).first()).toBeVisible();

    await page.goto(`/formacao/aulas/${lessonId}`);
    const video = page.getByLabel(lessonTitle);
    await expect(video).toHaveAttribute('src', /lessons\/.+\.mp4/);

    // The browser fetches the file: the CSP (connect-src) and the bucket CORS must allow it.
    const src = await video.getAttribute('src');
    const body = await page.evaluate(async (url) => (await fetch(url)).text(), src ?? '');
    expect(body).toBe(CONTENT);

    await page.getByRole('button', { name: 'Mark as completed' }).click();
    await expect(page.getByRole('button', { name: 'Completed' })).toBeDisabled();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Completed' })).toBeDisabled();
  } finally {
    await request.delete(`/api/v1/admin/categories/${categoryId}`, { headers });
    await request.delete(`/api/v1/admin/modules/${moduleId}`, { headers });
  }
});
