import { expect, test } from './fixtures';

// The seeded admin (DevDataSeeder, dev profile).
const ADMIN = { email: 'admin@example.com', password: 'Password123!' };

// Needs the real storage: the browser must be allowed to PUT to the presigned URL (CORS).
test('an admin uploads a video from the browser straight to the storage', async ({ page }) => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await page.goto('/login');

  const login = await page.request.post('/api/v1/auth/login', { data: ADMIN });
  const { accessToken } = (await login.json()) as { accessToken: string };
  const headers = { Authorization: `Bearer ${accessToken}` };

  const course = await page.request.post('/api/v1/admin/courses', {
    headers,
    data: { title: `E2E Video Course ${suffix}`, description: '', icon: 'FIRE', status: 'DRAFT' },
  });
  const { id: courseId } = (await course.json()) as { id: string };
  const module = await page.request.post(`/api/v1/admin/courses/${courseId}/modules`, {
    headers,
    data: { title: `E2E Video Module ${suffix}`, description: '' },
  });
  const { id: moduleId } = (await module.json()) as { id: string };
  const lesson = await page.request.post(`/api/v1/admin/modules/${moduleId}/lessons`, {
    headers,
    data: { title: 'E2E Video Lesson', description: '' },
  });
  const { id: lessonId } = (await lesson.json()) as { id: string };

  const content = 'not really a video';
  const started = await page.request.post(`/api/v1/admin/lessons/${lessonId}/video-upload`, {
    headers,
    data: { contentType: 'video/mp4', sizeBytes: content.length },
  });
  const target = (await started.json()) as { uploadUrl: string; key: string };

  // From the page, so the browser does its CORS check against the real storage.
  const status = await page.evaluate(
    async ({ url, body }) => {
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'video/mp4' },
        body: new Blob([body], { type: 'video/mp4' }),
      });
      return response.status;
    },
    { url: target.uploadUrl, body: content },
  );
  expect(status).toBe(200);

  const completed = await page.request.post(
    `/api/v1/admin/lessons/${lessonId}/video-upload/complete`,
    { headers, data: { key: target.key, durationSeconds: 42 } },
  );
  expect(completed.ok()).toBe(true);
  expect(await completed.json()).toMatchObject({
    durationSeconds: 42,
    videoSizeBytes: content.length,
  });

  // Clean up: deleting the course removes its module, the lesson and its file.
  const removed = await page.request.delete(`/api/v1/admin/courses/${courseId}`, { headers });
  expect(removed.status()).toBe(204);
});
