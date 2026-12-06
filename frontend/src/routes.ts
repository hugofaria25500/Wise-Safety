import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';
// Route lists are imported from each feature's routes.ts directly (not its index.ts): this file is
// read by the build in Node, so it must not pull in React components.
import { adminRoutes } from './features/admin/routes';
import { authRoutes } from './features/auth/routes';
import { organizationRoutes } from './features/organizations/routes';
import { siteRoutes } from './features/site/routes';
import { trainingRoutes } from './features/training/routes';
import { trainingAdminRoutes } from './features/training-admin/routes';

/** All routes. Each feature exports its own; this file only assembles them. Paths are from src/. */
export default [
  index('app/routes/home.tsx'),
  ...siteRoutes,
  layout('app/routes/guest.tsx', authRoutes),
  layout('app/routes/authenticated.tsx', [
    ...trainingRoutes,
    route('admin', 'app/routes/admin.tsx', [
      ...adminRoutes,
      ...trainingAdminRoutes,
      ...organizationRoutes,
    ]),
  ]),
  route('*', 'app/routes/not-found.tsx'),
] satisfies RouteConfig;
