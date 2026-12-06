import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { ListUsersStatus } from '@/api/generated/model';

export const USER_STATUSES = [
  'ACTIVE',
  'INVITED',
  'DISABLED',
] as const satisfies readonly ListUsersStatus[];

export type UserFilters = { q: string; status: ListUsersStatus | undefined; page: number };

function isUserStatus(value: string | null): value is ListUsersStatus {
  return USER_STATUSES.some((status) => status === value);
}

/** Filters live in the URL (?q=&status=&page=), like the organizations list. */
export function useUserFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status');
  const filters: UserFilters = {
    q: searchParams.get('q') ?? '',
    status: isUserStatus(status) ? status : undefined,
    page: Math.max(0, Number(searchParams.get('page')) || 0),
  };

  const setFilters = useCallback(
    (changes: Partial<UserFilters>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          // `{ status: undefined }` means "remove the filter", so undefined values are expected.
          const entries = Object.entries(changes) as [string, string | number | undefined][];
          for (const [key, value] of entries) {
            if (value === undefined || value === '' || value === 0) next.delete(key);
            else next.set(key, String(value));
          }
          if (!('page' in changes)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    filters,
    setFilters,
    hasActiveFilters: filters.q !== '' || filters.status !== undefined,
  };
}
