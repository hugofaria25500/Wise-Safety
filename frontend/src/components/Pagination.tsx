import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

type PaginationProps = {
  /** Zero-based, like the API. */
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={t('pagination.label')} className="flex items-center justify-between gap-4">
      <Button
        variant="outline"
        disabled={page === 0}
        onClick={() => {
          onPageChange(page - 1);
        }}
      >
        <ChevronLeftIcon aria-hidden />
        {t('pagination.previous')}
      </Button>
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {t('pagination.pageOf', { page: page + 1, total: totalPages })}
      </p>
      <Button
        variant="outline"
        disabled={page >= totalPages - 1}
        onClick={() => {
          onPageChange(page + 1);
        }}
      >
        {t('pagination.next')}
        <ChevronRightIcon aria-hidden />
      </Button>
    </nav>
  );
}
