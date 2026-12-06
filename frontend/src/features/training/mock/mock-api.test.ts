import { DEMO_ADMIN, DEMO_USER } from '@/test/msw/db';
import { useAuthStore } from '@/stores/auth-store';
import { completeLesson, fetchCatalog } from './mock-api';

function signInAs(user: typeof DEMO_USER) {
  useAuthStore.setState({ status: 'authenticated', accessToken: 'token', user });
}

describe('training mock api', () => {
  it('keeps the progress of each account separate', async () => {
    signInAs(DEMO_USER);
    await completeLesson('fire-basics-1');

    signInAs(DEMO_ADMIN);

    expect((await fetchCatalog()).completedLessonIds).toEqual([]);
    signInAs(DEMO_USER);
    expect((await fetchCatalog()).completedLessonIds).toEqual(['fire-basics-1']);
  });

  it('ignores corrupt stored progress', async () => {
    signInAs(DEMO_USER);
    localStorage.setItem(`training-mock-completed-lessons:${DEMO_USER.id}`, '{not json');

    expect((await fetchCatalog()).completedLessonIds).toEqual([]);
  });
});
