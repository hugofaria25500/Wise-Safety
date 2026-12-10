import type {
  TraineeCatalogResponse,
  TraineeCourse,
  TraineeCourseIcon,
  TraineeLesson,
  TraineeModule,
} from '@/api/generated/model';

/** The trainee catalogue, as the API returns it (docs/features/training-courses.md). */
export type Catalog = TraineeCatalogResponse;
export type Course = TraineeCourse;
export type CourseIcon = TraineeCourseIcon;
export type Lesson = TraineeLesson;
export type TrainingModule = TraineeModule;
