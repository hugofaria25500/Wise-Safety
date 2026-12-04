import type { RouteObject } from 'react-router';

/** Mounted under /admin (admins only, see app/router.tsx). */
export const organizationRoutes: RouteObject[] = [
  {
    path: 'organizacoes',
    lazy: async () => ({
      Component: (await import('./pages/OrganizationListPage')).OrganizationListPage,
    }),
  },
];
