/** The training catalogue. Mirrors what the backend will return (docs/features/training-courses.md). */
export type CategoryIcon = 'fire' | 'events' | 'firstAid' | 'buildings';

export type Lesson = {
  id: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
};

/** A module can belong to several categories. */
export type TrainingModule = {
  id: string;
  title: string;
  description: string;
  lessonIds: string[];
};

export type Category = {
  id: string;
  title: string;
  description: string;
  icon: CategoryIcon;
  moduleIds: string[];
};

export type Catalog = {
  categories: Category[];
  modules: TrainingModule[];
  lessons: Lesson[];
  /** Ids of the lessons the signed-in user has finished. */
  completedLessonIds: string[];
};
