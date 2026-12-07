import type {
  TraineeCatalogResponse,
  TraineeCategory,
  TraineeCategoryIcon,
  TraineeLesson,
  TraineeModule,
} from '@/api/generated/model';

/** The trainee catalogue, as the API returns it (docs/features/training-courses.md). */
export type Catalog = TraineeCatalogResponse;
export type Category = TraineeCategory;
export type CategoryIcon = TraineeCategoryIcon;
export type Lesson = TraineeLesson;
export type TrainingModule = TraineeModule;
