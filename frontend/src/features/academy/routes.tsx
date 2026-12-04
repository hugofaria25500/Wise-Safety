import type { RouteObject } from 'react-router';

export const academyRoutes: RouteObject[] = [
  {
    path: 'academia',
    lazy: async () => ({ Component: (await import('./pages/MyCoursesPage')).MyCoursesPage }),
  },
];
