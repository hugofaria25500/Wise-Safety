import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useEffect } from 'react';
import { refreshSession } from '@/api/http-client';
import { Toaster } from '@/components/ui/sonner';
import { useApplyTheme } from '@/hooks/useApplyTheme';
import { useAuthStore } from '@/stores/auth-store';
import { queryClient } from './query-client';

/** Global providers + session restore on page load. Wraps every route (see src/root.tsx). */
export function AppProviders({ children }: { children: ReactNode }) {
  useApplyTheme();

  useEffect(() => {
    // The access token lives only in memory, so a page reload starts "unknown".
    // The httpOnly refresh cookie (if any) restores the session.
    if (useAuthStore.getState().status === 'unknown') {
      void refreshSession();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors closeButton />
    </QueryClientProvider>
  );
}
