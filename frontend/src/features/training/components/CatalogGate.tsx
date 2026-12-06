import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useCatalog } from '../hooks/useCatalog';
import type { Catalog } from '../types';

type CatalogGateProps = { children: (catalog: Catalog) => ReactNode };

/** Handles the loading and error states of the catalogue so each page only renders the data. */
export function CatalogGate({ children }: CatalogGateProps) {
  const { t } = useTranslation('training');
  const { data, isPending, isError, refetch } = useCatalog();

  if (isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title={t('loadError.title')}
        message={t('loadError.message')}
        onRetry={() => void refetch()}
      />
    );
  }
  return <>{children(data)}</>;
}
