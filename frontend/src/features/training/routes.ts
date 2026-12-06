import { type RouteConfigEntry, layout, route } from '@react-router/dev/routes';

export const trainingRoutes: RouteConfigEntry[] = [
  layout('app/routes/training.tsx', [
    route('formacao', 'features/training/pages/TrainingHomePage.tsx'),
    route('formacao/em-curso', 'features/training/pages/InProgressPage.tsx'),
    route('formacao/concluidas', 'features/training/pages/CompletedPage.tsx'),
    route('formacao/categorias/:categoryId', 'features/training/pages/CategoryPage.tsx'),
    route('formacao/modulos/:moduleId', 'features/training/pages/ModulePage.tsx'),
    route('formacao/aulas/:lessonId', 'features/training/pages/LessonPage.tsx'),
  ]),
];
