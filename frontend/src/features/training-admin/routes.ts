import { type RouteConfigEntry, route } from '@react-router/dev/routes';

/** Mounted under /admin (admins only, see src/routes.ts). */
export const trainingAdminRoutes: RouteConfigEntry[] = [
  route('cursos', 'features/training-admin/pages/TrainingAdminPage.tsx'),
  route('cursos/modulos/:moduleId', 'features/training-admin/pages/ModuleAdminPage.tsx'),
];
