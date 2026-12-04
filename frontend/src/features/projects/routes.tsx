import type { RouteObject } from 'react-router';

export const projectRoutes: RouteObject[] = [
  {
    path: 'projects',
    lazy: async () => ({ Component: (await import('./pages/ProjectListPage')).ProjectListPage }),
  },
];
