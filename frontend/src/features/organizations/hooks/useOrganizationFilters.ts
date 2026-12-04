import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { OrganizationResponseType } from '@/api/generated/model';

export type OrganizationFilters = {
  q: string;
  type: OrganizationResponseType | undefined;
  page: number;
};

export const ORGANIZATION_TYPES = [
  'COMPANY',
  'UNIVERSITY',
  'OTHER',
] as const satisfies readonly OrganizationResponseType[];

function isOrganizationType(value: string | null): value is OrganizationResponseType {
  return ORGANIZATION_TYPES.some((type) => type === value);
}

/**
 * Filters live in the URL (?q=&type=&page=), so they survive reloads and can be shared.
 * Changing a filter resets to the first page.
 */
export function useOrganizationFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const type = searchParams.get('type');
  const filters: OrganizationFilters = {
    q: searchParams.get('q') ?? '',
    type: isOrganizationType(type) ? type : undefined,
    page: Math.max(0, Number(searchParams.get('page')) || 0),
  };

  const setFilters = useCallback(
    (changes: Partial<OrganizationFilters>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          // `{ type: undefined }` means "remove the filter", so undefined values are expected here.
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

  const hasActiveFilters = filters.q !== '' || filters.type !== undefined;

  return { filters, setFilters, hasActiveFilters };
}
