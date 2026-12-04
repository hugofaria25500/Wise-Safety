import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { ProjectResponseStatus } from '@/api/generated/model';

export type ProjectFilters = {
  q: string;
  status: ProjectResponseStatus | undefined;
  page: number;
};

const STATUSES: readonly string[] = ['ACTIVE', 'ARCHIVED'] satisfies ProjectResponseStatus[];

/**
 * Filters live in the URL (?q=&status=&page=), so they survive reloads and can be shared.
 * Changing a filter resets to the first page.
 */
export function useProjectFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status');
  const filters: ProjectFilters = {
    q: searchParams.get('q') ?? '',
    status: status && STATUSES.includes(status) ? (status as ProjectResponseStatus) : undefined,
    page: Math.max(0, Number(searchParams.get('page')) || 0),
  };

  const setFilters = useCallback(
    (changes: Partial<ProjectFilters>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          // `{ status: undefined }` means "remove the filter", so undefined values are expected here.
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

  const hasActiveFilters = filters.q !== '' || filters.status !== undefined;

  return { filters, setFilters, hasActiveFilters };
}
