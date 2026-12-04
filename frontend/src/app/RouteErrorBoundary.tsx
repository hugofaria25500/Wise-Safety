import { useTranslation } from 'react-i18next';
import { useRouteError } from 'react-router';
import { ErrorState } from '@/components/ErrorState';
import { useErrorMessage } from '@/hooks/useErrorMessage';

/** Shown when a route crashes while rendering or loading code (e.g. a failed lazy import). */
export function RouteErrorBoundary() {
  const error = useRouteError();
  const errorMessage = useErrorMessage();
  const { t } = useTranslation();
  return (
    <main className="mx-auto flex min-h-svh max-w-md items-center p-6">
      <ErrorState
        title={t('errorState.title')}
        message={errorMessage(error)}
        onRetry={() => {
          window.location.reload();
        }}
      />
    </main>
  );
}
