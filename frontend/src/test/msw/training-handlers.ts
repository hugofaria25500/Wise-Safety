import { http, HttpResponse } from 'msw';
import { TEST_ADMIN_TOKEN, TEST_TOKEN, db } from './db';
import { problem } from './problem';

/** What a trainee sees: the catalogue in db.state.training, and the lessons they finished. */

function isSignedIn(request: Request) {
  const authorization = request.headers.get('Authorization');
  return authorization === `Bearer ${TEST_TOKEN}` || authorization === `Bearer ${TEST_ADMIN_TOKEN}`;
}

const training = () => db.state.training;

export const trainingHandlers = [
  http.get('*/api/v1/training/catalog', ({ request }) => {
    if (!isSignedIn(request)) return problem(401, 'auth.unauthorized');
    return HttpResponse.json({
      ...training().catalog,
      completedLessonIds: [...training().completed],
    });
  }),

  http.get('*/api/v1/training/lessons/:id/playback', ({ request, params }) => {
    if (!isSignedIn(request)) return problem(401, 'auth.unauthorized');
    if (!training().catalog.lessons.some((lesson) => lesson.id === params.id)) {
      return problem(404, 'lesson.notFound');
    }
    return HttpResponse.json({
      url: `https://storage.test/videos/${String(params.id)}.mp4`,
      expiresAt: '2099-01-01T00:00:00Z',
    });
  }),

  http.put('*/api/v1/training/lessons/:id/completion', ({ request, params }) => {
    if (!isSignedIn(request)) return problem(401, 'auth.unauthorized');
    if (!training().catalog.lessons.some((lesson) => lesson.id === params.id)) {
      return problem(404, 'lesson.notFound');
    }
    training().completed.add(String(params.id));
    return new HttpResponse(null, { status: 204 });
  }),
];
