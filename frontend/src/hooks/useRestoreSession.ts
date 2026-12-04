import { useEffect } from 'react';
import { refreshSession } from '@/api/http-client';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Restores the session from the httpOnly refresh cookie when a page needs to know who is logged
 * in (the access token lives only in memory, so a reload starts "unknown"). Called by the route
 * guards only: public pages never ask, so they make no API call. Concurrent calls share one
 * request.
 */
export function useRestoreSession() {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (status === 'unknown') void refreshSession();
  }, [status]);

  return status;
}
