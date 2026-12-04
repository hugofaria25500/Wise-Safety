import type { ReactNode } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { FullPageLoader } from '@/components/FullPageLoader';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { useAuthStore } from '@/stores/auth-store';

/** For login/register: logged-in users are sent on to where they wanted to go. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  const [searchParams] = useSearchParams();

  if (status === 'unknown') return <FullPageLoader />;
  if (status === 'authenticated') {
    return <Navigate to={safeRedirectPath(searchParams.get('redirect'), '/projects')} replace />;
  }
  return children;
}
