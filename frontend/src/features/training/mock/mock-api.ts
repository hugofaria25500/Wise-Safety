import type { Catalog } from '../types';
import { MOCK_CATEGORIES, MOCK_LESSONS, MOCK_MODULES } from './catalog-data';

// Stand-in for the training API until the courses feature exists. Progress is kept in
// localStorage so it survives a refresh while we demo.
const STORAGE_KEY = 'training-mock-completed-lessons';

function readCompleted(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  return Promise.resolve();
}
