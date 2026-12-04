import { Navigate, createBrowserRouter, type RouteObject } from 'react-router';
import { academyRoutes } from '@/features/academy';
import { authRoutes } from '@/features/auth';
import { organizationRoutes } from '@/features/organizations';
import { GuestOnly } from './GuestOnly';
import { NotFoundPage } from './NotFoundPage';
import { RequireAuth } from './RequireAuth';
import { RequireRole } from './RequireRole';
import { RouteErrorBoundary } from './RouteErrorBoundary';
import { AdminLayout } from './layouts/AdminLayout';
import { AppLayout } from './layouts/AppLayout';
import { AuthLayout } from './layouts/AuthLayout';

/** All routes. Each feature exports its own routes; this file only assembles them. */
export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        element: (
          <GuestOnly>
            <AuthLayout />
          </GuestOnly>
        ),
        children: authRoutes,
      },
      {
        element: (
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Navigate to="/academia" replace /> },
          ...academyRoutes,
          {
            path: 'admin',
            element: (
              <RequireRole requiredRole="ADMIN">
                <AdminLayout />
              </RequireRole>
            ),
            children: [
              { index: true, element: <Navigate to="/admin/organizacoes" replace /> },
              ...organizationRoutes,
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
