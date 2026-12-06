import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { USER_STATUSES, type UserStatus } from '../mock/users';

export type UserFilters = { q: string; status: UserStatus | undefined };

function isUserStatus(value: string | null): value is UserStatus {
  return USER_STATUSES.some((status) => status === value);
}

/** Filters live in the URL (?q=&status=), like the organizations list. */
export function useUserFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status');
  const filters: UserFilters = {
    q: searchParams.get('q') ?? '',
    status: isUserStatus(status) ? status : undefined,
  };

  const setFilters = useCallback(
    (changes: Partial<UserFilters>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          // `{ status: undefined }` means "remove the filter".
          const entries = Object.entries(changes) as [string, string | undefined][];
          for (const [key, value] of entries) {
            if (value === undefined || value === '') next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { filters, setFilters };
}
