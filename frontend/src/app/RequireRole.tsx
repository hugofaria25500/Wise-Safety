import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import type { UserResponseRole } from '@/api/generated/model';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Shows the route only to users with `requiredRole`; others go to their courses. Use inside RequireAuth.
 * This only hides screens: the backend checks the role on every request.
 */
export function RequireRole({
  requiredRole,
  children,
}: {
  requiredRole: UserResponseRole;
  children: ReactNode;
}) {
  const userRole = useAuthStore((state) => state.user?.role);
  if (userRole !== requiredRole) return <Navigate to="/academia" replace />;
  return children;
}
