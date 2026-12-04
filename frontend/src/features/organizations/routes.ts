import { type RouteConfigEntry, route } from '@react-router/dev/routes';

/** Mounted under /admin (admins only, see src/routes.ts). */
export const organizationRoutes: RouteConfigEntry[] = [
  route('organizacoes', 'features/organizations/pages/OrganizationListPage.tsx'),
];
