import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { refreshSession } from '@/api/http-client';
import { Toaster } from '@/components/ui/sonner';
import { useApplyTheme } from '@/hooks/useApplyTheme';
import { useAuthStore } from '@/stores/auth-store';
import { queryClient } from './query-client';
import { router } from './router';

/** Root component: global providers + session restore on page load. */
export function App() {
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
      <RouterProvider router={router} />
      <Toaster richColors closeButton />
    </QueryClientProvider>
  );
}
