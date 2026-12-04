import { keepPreviousData, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import {
  getListProjectsQueryKey,
  useArchiveProject as useArchiveProjectRequest,
  useCreateProject as useCreateProjectRequest,
  useDeleteProject as useDeleteProjectRequest,
  useListProjects,
  useUpdateProject as useUpdateProjectRequest,
} from '@/api/generated/projects/projects';
import type { ProjectFilters } from './useProjectFilters';

export const PROJECTS_PAGE_SIZE = 12;

/** The current user's projects for the given filters. Keeps the old page visible while loading. */
export function useProjects({ q, status, page }: ProjectFilters) {
  return useListProjects(
    { q: q || undefined, status, page, size: PROJECTS_PAGE_SIZE, sort: ['createdAt,desc'] },
    { query: { placeholderData: keepPreviousData } },
  );
}

/** Refetch every project list (all filters/pages) after a change. */
function useInvalidateProjects() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
}

export function useCreateProject() {
  const { t } = useTranslation('projects');
  const invalidate = useInvalidateProjects();
  return useCreateProjectRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.created'));
        await invalidate();
      },
    },
  });
}

export function useUpdateProject() {
  const { t } = useTranslation('projects');
  const invalidate = useInvalidateProjects();
  return useUpdateProjectRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.updated'));
        await invalidate();
      },
    },
  });
}

export function useArchiveProject() {
  const { t } = useTranslation('projects');
  const invalidate = useInvalidateProjects();
  return useArchiveProjectRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.archived'));
        await invalidate();
      },
    },
  });
}

export function useDeleteProject() {
  const { t } = useTranslation('projects');
  const invalidate = useInvalidateProjects();
  return useDeleteProjectRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.deleted'));
        await invalidate();
      },
    },
  });
}

/** Exposed so screens can refresh the list after a conflict (409 stale). */
export { useInvalidateProjects };
