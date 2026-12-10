import type { ReactNode } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { FullPageLoader } from '@/components/FullPageLoader';
import { useRestoreSession } from '@/hooks/useRestoreSession';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { useAuthStore } from '@/stores/auth-store';
import { homePathFor } from './home-path';

/** For login/register: logged-in users are sent on to where they wanted to go, or to their own area. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useRestoreSession();
  const role = useAuthStore((state) => state.user?.role);
  const [searchParams] = useSearchParams();

  if (status === 'unknown') return <FullPageLoader />;
  if (status === 'authenticated') {
    const home = role ? homePathFor(role) : '/formacao';
    return <Navigate to={safeRedirectPath(searchParams.get('redirect'), home)} replace />;
  }
  return children;
}
