import { Building2Icon, PlusIcon, SearchXIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OrganizationResponse } from '@/api/generated/model';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Pagination } from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { DeleteOrganizationDialog } from '../components/DeleteOrganizationDialog';
import { OrganizationFilters } from '../components/OrganizationFilters';
import { OrganizationFormDialog } from '../components/OrganizationFormDialog';
import { OrganizationTable } from '../components/OrganizationTable';
import { OrganizationTableSkeleton } from '../components/OrganizationTableSkeleton';
import { useOrganizationFilters } from '../hooks/useOrganizationFilters';
import { useOrganizations } from '../hooks/useOrganizations';

type FormState = { open: false } | { open: true; organization?: OrganizationResponse };

/** Reference page: list with search/filter/paging, and loading/error/empty states. */
export function OrganizationListPage() {
  const { t } = useTranslation('organizations');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const { filters, setFilters, hasActiveFilters } = useOrganizationFilters();
  const organizations = useOrganizations(filters);
  const [form, setForm] = useState<FormState>({ open: false });
  const [toDelete, setToDelete] = useState<OrganizationResponse>();

  // A page past the end (last item on it deleted, or an old link): jump to the last real page.
  const result = organizations.data;
  useEffect(() => {
    if (result?.content.length === 0 && result.page > 0) {
      setFilters({ page: Math.max(0, result.totalPages - 1) });
    }
  }, [result, setFilters]);

  const openCreate = () => {
    setForm({ open: true });
  };

  return (
    <>
      <PageHeader
        title={t('list.title')}
        description={t('list.description')}
        actions={
          <Button onClick={openCreate}>
            <PlusIcon aria-hidden />
            {t('list.create')}
          </Button>
        }
      />

      <OrganizationFilters filters={filters} onChange={setFilters} />

      {organizations.isPending ? (
        <OrganizationTableSkeleton />
      ) : organizations.isError ? (
        <ErrorState
          title={tc('errorState.title')}
          message={errorMessage(organizations.error)}
          onRetry={() => void organizations.refetch()}
        />
      ) : organizations.data.content.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchXIcon}
            title={t('list.noResultsTitle')}
            description={t('list.noResultsDescription')}
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ q: '', type: undefined });
                }}
              >
                {t('list.clearFilters')}
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={Building2Icon}
            title={t('list.emptyTitle')}
            description={t('list.emptyDescription')}
            action={<Button onClick={openCreate}>{t('list.create')}</Button>}
          />
        )
      ) : (
        <>
          <OrganizationTable
            organizations={organizations.data.content}
            onEdit={(selected) => {
              setForm({ open: true, organization: selected });
            }}
            onDelete={setToDelete}
          />
          <Pagination
            page={organizations.data.page}
            totalPages={organizations.data.totalPages}
            onPageChange={(page) => {
              setFilters({ page });
            }}
          />
        </>
      )}

      <OrganizationFormDialog
        open={form.open}
        organization={form.open ? form.organization : undefined}
        onOpenChange={(open) => {
          if (!open) setForm({ open: false });
        }}
      />
      <DeleteOrganizationDialog
        organization={toDelete}
        onClose={() => {
          setToDelete(undefined);
        }}
      />
    </>
  );
}

// Route module: the router loads the default export (see src/routes.ts).
export default OrganizationListPage;
