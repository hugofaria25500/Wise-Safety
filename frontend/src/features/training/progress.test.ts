import { TRAINING_COURSES, TRAINING_LESSONS, TRAINING_MODULES } from '@/test/training-fixture';
import {
  courseOfModule,
  courseProgress,
  moduleProgress,
  moduleStatus,
  modulesOfCourse,
  nextLesson,
  overallProgress,
} from './progress';
import type { Catalog } from './types';

function catalogWith(completedLessonIds: string[]): Catalog {
  return {
    courses: TRAINING_COURSES,
    modules: TRAINING_MODULES,
    lessons: TRAINING_LESSONS,
    completedLessonIds,
  };
}

const find = <T extends { id: string }>(items: T[], id: string) => items.find((i) => i.id === id)!;

describe('training progress', () => {
  it('counts the lessons done in a module', () => {
    const catalog = catalogWith(['fire-basics-1', 'fire-basics-2']);

    const progress = moduleProgress(catalog, find(TRAINING_MODULES, 'fire-basics'));

    expect(progress).toEqual({ done: 2, total: 3 });
  });

  it('classifies a module as not started, in progress or completed', () => {
    expect(moduleStatus({ done: 0, total: 3 })).toBe('notStarted');
    expect(moduleStatus({ done: 1, total: 3 })).toBe('inProgress');
    expect(moduleStatus({ done: 3, total: 3 })).toBe('completed');
  });

  it('counts the lessons of a course over all its modules', () => {
    const catalog = catalogWith(['fire-basics-1', 'evacuation-1', 'crowd-management-1']);

    const fire = courseProgress(catalog, find(TRAINING_COURSES, 'fire-safety'));

    expect(fire).toEqual({ done: 2, total: 10 });
  });

  it('knows the modules of a course in order, and the course of a module', () => {
    const catalog = catalogWith([]);
    const fire = find(TRAINING_COURSES, 'fire-safety');

    expect(modulesOfCourse(catalog, fire).map((module) => module.id)).toEqual([
      'fire-basics',
      'first-response',
      'evacuation',
    ]);
    expect(courseOfModule(catalog, find(TRAINING_MODULES, 'evacuation'))).toBe(fire);
  });

  it('reports the overall progress over every lesson', () => {
    const progress = overallProgress(catalogWith(['fire-basics-1']));

    expect(progress.done).toBe(1);
    expect(progress.total).toBe(TRAINING_LESSONS.length);
  });

  it('suggests the first lesson when nothing was started', () => {
    expect(nextLesson(catalogWith([]))?.id).toBe('basic-life-support-1');
  });

  it('suggests the next lesson of a module that was started', () => {
    const catalog = catalogWith(['crowd-management-1']);

    expect(nextLesson(catalog)?.id).toBe('crowd-management-2');
  });

  it('suggests nothing when every lesson is done', () => {
    expect(nextLesson(catalogWith(TRAINING_LESSONS.map((l) => l.id)))).toBeUndefined();
  });
});
