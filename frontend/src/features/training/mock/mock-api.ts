import { useAuthStore } from '@/stores/auth-store';
import type { Catalog } from '../types';
import { MOCK_CATEGORIES, MOCK_LESSONS, MOCK_MODULES } from './catalog-data';

// Stand-in for the training API until the courses feature exists. Progress is kept in
// localStorage so it survives a refresh while we demo. The key includes the user id so two
// accounts on one browser don't share progress.
function storageKey(): string {
  return `training-mock-completed-lessons:${useAuthStore.getState().user?.id ?? 'anonymous'}`;
}

function readCompleted(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey()) ?? '[]');
    return Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function fetchCatalog(): Promise<Catalog> {
  return Promise.resolve({
    categories: MOCK_CATEGORIES,
    modules: MOCK_MODULES,
    lessons: MOCK_LESSONS,
    completedLessonIds: readCompleted(),
  });
}

export function completeLesson(lessonId: string): Promise<void> {
  const completed = new Set(readCompleted());
  completed.add(lessonId);
  localStorage.setItem(storageKey(), JSON.stringify([...completed]));
  return Promise.resolve();
}
