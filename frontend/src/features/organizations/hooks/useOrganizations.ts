import { keepPreviousData, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  getListOrganizationsQueryKey,
  useCreateOrganization as useCreateOrganizationRequest,
  useDeleteOrganization as useDeleteOrganizationRequest,
  useListOrganizations,
  useUpdateOrganization as useUpdateOrganizationRequest,
} from '@/api/generated/organizations-admin/organizations-admin';
import type { OrganizationFilters } from './useOrganizationFilters';

export const ORGANIZATIONS_PAGE_SIZE = 20;

/** Organizations for the given filters, by name. Keeps the old page visible while loading. */
export function useOrganizations({ q, type, page }: OrganizationFilters) {
  return useListOrganizations(
    { q: q || undefined, type, page, size: ORGANIZATIONS_PAGE_SIZE, sort: ['name,asc'] },
    { query: { placeholderData: keepPreviousData } },
  );
}

/** Refetch every organization list (all filters/pages) after a change. */
export function useInvalidateOrganizations() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: getListOrganizationsQueryKey() });
}

export function useCreateOrganization() {
  const { t } = useTranslation('organizations');
  const invalidate = useInvalidateOrganizations();
  return useCreateOrganizationRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.created'));
        await invalidate();
      },
    },
  });
}

export function useUpdateOrganization() {
  const { t } = useTranslation('organizations');
  const invalidate = useInvalidateOrganizations();
  return useUpdateOrganizationRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.updated'));
        await invalidate();
      },
    },
  });
}

export function useDeleteOrganization() {
  const { t } = useTranslation('organizations');
  const invalidate = useInvalidateOrganizations();
  return useDeleteOrganizationRequest({
    mutation: {
      onSuccess: async () => {
        toast.success(t('toast.deleted'));
        await invalidate();
      },
    },
  });
}
