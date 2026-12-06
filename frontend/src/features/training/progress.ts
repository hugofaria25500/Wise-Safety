import type { Catalog, Category, Lesson, TrainingModule } from './types';

export type Progress = { done: number; total: number; percent: number };
export type ModuleStatus = 'notStarted' | 'inProgress' | 'completed';

function toProgress(done: number, total: number): Progress {
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function lessonsOfModule(catalog: Catalog, module: TrainingModule): Lesson[] {
  return module.lessonIds.flatMap((id) => catalog.lessons.find((lesson) => lesson.id === id) ?? []);
}

export function modulesOfCategory(catalog: Catalog, category: Category): TrainingModule[] {
  return category.moduleIds.flatMap((id) => catalog.modules.find((m) => m.id === id) ?? []);
}

export function categoriesOfModule(catalog: Catalog, moduleId: string): Category[] {
  return catalog.categories.filter((category) => category.moduleIds.includes(moduleId));
}

function progressOf(catalog: Catalog, lessons: Lesson[]): Progress {
  const completed = new Set(catalog.completedLessonIds);
  return toProgress(lessons.filter((lesson) => completed.has(lesson.id)).length, lessons.length);
}

export function moduleProgress(catalog: Catalog, module: TrainingModule): Progress {
  return progressOf(catalog, lessonsOfModule(catalog, module));
}

/** A shared module counts once, so its lessons are not double-counted. */
export function categoryProgress(catalog: Catalog, category: Category): Progress {
  return progressOf(
    catalog,
    modulesOfCategory(catalog, category).flatMap((module) => lessonsOfModule(catalog, module)),
  );
}

export function overallProgress(catalog: Catalog): Progress {
  return progressOf(catalog, catalog.lessons);
}

export function moduleStatus(progress: Progress): ModuleStatus {
  if (progress.done === 0) return 'notStarted';
  return progress.done === progress.total ? 'completed' : 'inProgress';
}

/** The first lesson not yet done, in catalogue order, starting from a module that was begun. */
export function nextLesson(catalog: Catalog): Lesson | undefined {
  const completed = new Set(catalog.completedLessonIds);
  const modules = catalog.modules.filter((module) => {
    const status = moduleStatus(moduleProgress(catalog, module));
    return status === 'inProgress';
  });
  const candidates = modules.length > 0 ? modules : catalog.modules;
  return candidates
    .flatMap((module) => lessonsOfModule(catalog, module))
    .find((lesson) => !completed.has(lesson.id));
}
