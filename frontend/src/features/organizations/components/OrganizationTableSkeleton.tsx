import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder rows while the first page loads. */
export function OrganizationTableSkeleton() {
  const { t } = useTranslation('organizations');
  return (
    <div className="space-y-2" role="status" aria-label={t('list.loading')}>
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}
