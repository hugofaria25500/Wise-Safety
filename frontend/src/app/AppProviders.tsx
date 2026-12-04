import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { useApplyTheme } from '@/hooks/useApplyTheme';
import { queryClient } from './query-client';

/** Global providers. Wrap every route (see src/root.tsx). The session is restored by the guards. */
export function AppProviders({ children }: { children: ReactNode }) {
  useApplyTheme();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster richColors closeButton />
    </QueryClientProvider>
  );
}
