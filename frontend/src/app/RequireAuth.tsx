import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { FullPageLoader } from '@/components/FullPageLoader';
import { useRestoreSession } from '@/hooks/useRestoreSession';

/** Protects a route: anonymous users go to /login and come back here after logging in. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const status = useRestoreSession();
  const location = useLocation();

  if (status === 'unknown') return <FullPageLoader />;
  if (status === 'anonymous') {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }
  return children;
}
