import { FolderPlusIcon, PlusIcon, SearchXIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { ProjectResponse } from '@/api/generated/model';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Pagination } from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { DeleteProjectDialog } from '../components/DeleteProjectDialog';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectFilters } from '../components/ProjectFilters';
import { ProjectFormDialog } from '../components/ProjectFormDialog';
import { ProjectGridSkeleton } from '../components/ProjectGridSkeleton';
import { useProjectFilters } from '../hooks/useProjectFilters';
import { useArchiveProject, useProjects } from '../hooks/useProjects';

type FormState = { open: false } | { open: true; project?: ProjectResponse };

/** Reference page: list with search/filter/paging, and loading/error/empty states. */
export function ProjectListPage() {
  const { t } = useTranslation('projects');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const { filters, setFilters, hasActiveFilters } = useProjectFilters();
  const projects = useProjects(filters);
  const archiveProject = useArchiveProject();
  const [form, setForm] = useState<FormState>({ open: false });
  const [toDelete, setToDelete] = useState<ProjectResponse>();

  const openCreate = () => {
    setForm({ open: true });
  };
  const archive = (project: ProjectResponse) => {
    archiveProject.mutate(
      { id: project.id },
      { onError: (error) => toast.error(errorMessage(error)) },
    );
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

      <ProjectFilters filters={filters} onChange={setFilters} />

      {projects.isPending ? (
        <ProjectGridSkeleton />
      ) : projects.isError ? (
        <ErrorState
          title={tc('errorState.title')}
          message={errorMessage(projects.error)}
          onRetry={() => void projects.refetch()}
        />
      ) : projects.data.content.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchXIcon}
            title={t('list.noResultsTitle')}
            description={t('list.noResultsDescription')}
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ q: '', status: undefined });
                }}
              >
                {t('list.clearFilters')}
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={FolderPlusIcon}
            title={t('list.emptyTitle')}
            description={t('list.emptyDescription')}
            action={<Button onClick={openCreate}>{t('list.create')}</Button>}
          />
        )
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.data.content.map((project) => (
              <li key={project.id} className="flex">
                <ProjectCard
                  project={project}
                  onEdit={(selected) => {
                    setForm({ open: true, project: selected });
                  }}
                  onArchive={archive}
                  onDelete={setToDelete}
                />
              </li>
            ))}
          </ul>
          <Pagination
            page={projects.data.page}
            totalPages={projects.data.totalPages}
            onPageChange={(page) => {
              setFilters({ page });
            }}
          />
        </>
      )}

      <ProjectFormDialog
        open={form.open}
        project={form.open ? form.project : undefined}
        onOpenChange={(open) => {
          if (!open) setForm({ open: false });
        }}
      />
      <DeleteProjectDialog
        project={toDelete}
        onClose={() => {
          setToDelete(undefined);
        }}
      />
    </>
  );
}
