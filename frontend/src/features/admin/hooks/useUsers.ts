import { keepPreviousData, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  getListUsersQueryKey,
  useDeactivateUser as useDeactivateUserRequest,
  useInviteUser as useInviteUserRequest,
  useListUsers,
  useReactivateUser as useReactivateUserRequest,
  useResendInvitation as useResendInvitationRequest,
} from '@/api/generated/users-admin/users-admin';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import type { UserFilters } from './useUserFilters';

export const USERS_PAGE_SIZE = 20;

/** Accounts for the given filters, newest first. Keeps the old page visible while loading. */
export function useUsers({ q, status, page }: UserFilters) {
  return useListUsers(
    { q: q || undefined, status, page, size: USERS_PAGE_SIZE, sort: ['createdAt,desc'] },
    { query: { placeholderData: keepPreviousData } },
  );
}

/** Refetch every user list (all filters/pages) after a change. */
export function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() });
}

function useOnError() {
  const errorMessage = useErrorMessage();
  return (error: unknown) => {
    toast.error(errorMessage(error));
  };
}

export function useInviteUser() {
  const invalidate = useInvalidateUsers();
  return useInviteUserRequest({ mutation: { onSuccess: () => invalidate() } });
}

export function useResendInvitation() {
  const { t } = useTranslation('admin');
  const invalidate = useInvalidateUsers();
  const onError = useOnError();
  return useResendInvitationRequest({
    mutation: {
      onSuccess: async (user) => {
        toast.success(t('toast.resent', { email: user.email }));
        await invalidate();
      },
      onError,
    },
  });
}

export function useDeactivateUser() {
  const { t } = useTranslation('admin');
  const invalidate = useInvalidateUsers();
  const onError = useOnError();
  return useDeactivateUserRequest({
    mutation: {
      onSuccess: async (user) => {
        toast.success(t('toast.deactivated', { email: user.email }));
        await invalidate();
      },
      onError,
    },
  });
}

export function useReactivateUser() {
  const { t } = useTranslation('admin');
  const invalidate = useInvalidateUsers();
  const onError = useOnError();
  return useReactivateUserRequest({
    mutation: {
      onSuccess: async (user) => {
        toast.success(t('toast.reactivated', { email: user.email }));
        await invalidate();
      },
      onError,
    },
  });
}
