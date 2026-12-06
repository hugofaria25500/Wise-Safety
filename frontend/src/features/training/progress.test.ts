import { MOCK_CATEGORIES, MOCK_LESSONS, MOCK_MODULES } from './mock/catalog-data';
import {
  categoriesOfModule,
  categoryProgress,
  moduleProgress,
  moduleStatus,
  nextLesson,
  overallProgress,
} from './progress';
import type { Catalog } from './types';

function catalogWith(completedLessonIds: string[]): Catalog {
  return {
    categories: MOCK_CATEGORIES,
    modules: MOCK_MODULES,
    lessons: MOCK_LESSONS,
    completedLessonIds,
  };
}

const find = <T extends { id: string }>(items: T[], id: string) => items.find((i) => i.id === id)!;

describe('training progress', () => {
  it('counts the lessons done in a module', () => {
    const catalog = catalogWith(['fire-basics-1', 'fire-basics-2']);

    const progress = moduleProgress(catalog, find(MOCK_MODULES, 'fire-basics'));

    expect(progress).toEqual({ done: 2, total: 3, percent: 67 });
  });

  it('classifies a module as not started, in progress or completed', () => {
    expect(moduleStatus({ done: 0, total: 3, percent: 0 })).toBe('notStarted');
    expect(moduleStatus({ done: 1, total: 3, percent: 33 })).toBe('inProgress');
    expect(moduleStatus({ done: 3, total: 3, percent: 100 })).toBe('completed');
  });

  it('counts a lesson of a shared module in every category that has the module', () => {
    const catalog = catalogWith(['evacuation-1']);

    const fire = categoryProgress(catalog, find(MOCK_CATEGORIES, 'fire-safety'));
    const events = categoryProgress(catalog, find(MOCK_CATEGORIES, 'events'));
    const firstAid = categoryProgress(catalog, find(MOCK_CATEGORIES, 'first-aid'));

    expect([fire.done, events.done, firstAid.done]).toEqual([1, 1, 0]);
    expect(categoriesOfModule(catalog, 'evacuation').map((c) => c.id)).toEqual([
      'fire-safety',
      'events',
    ]);
  });

  it('reports the overall progress over every lesson', () => {
    const progress = overallProgress(catalogWith(['fire-basics-1']));

    expect(progress.done).toBe(1);
    expect(progress.total).toBe(MOCK_LESSONS.length);
  });

  it('suggests the first lesson when nothing was started', () => {
    expect(nextLesson(catalogWith([]))?.id).toBe('fire-basics-1');
  });

  it('suggests the next lesson of a module that was started', () => {
    const catalog = catalogWith(['crowd-management-1']);

    expect(nextLesson(catalog)?.id).toBe('crowd-management-2');
  });

  it('suggests nothing when every lesson is done', () => {
    expect(nextLesson(catalogWith(MOCK_LESSONS.map((l) => l.id)))).toBeUndefined();
  });
});
