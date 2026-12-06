import { type RouteConfigEntry, index, route } from '@react-router/dev/routes';

/** Mounted under /admin (admins only, see src/routes.ts). */
export const adminRoutes: RouteConfigEntry[] = [
  index('features/admin/pages/AdminOverviewPage.tsx'),
  route('utilizadores', 'features/admin/pages/AdminUsersPage.tsx'),
];
