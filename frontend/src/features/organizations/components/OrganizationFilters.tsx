import { SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { OrganizationResponseType } from '@/api/generated/model';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { ORGANIZATION_TYPES } from '../schemas';
import type { OrganizationFilters as Filters } from '../hooks/useOrganizationFilters';

const ALL = 'ALL';

type OrganizationFiltersProps = {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
};

export function OrganizationFilters({ filters, onChange }: OrganizationFiltersProps) {
  const { t } = useTranslation('organizations');
  const [search, setSearch] = useState(filters.q);
  const debouncedSearch = useDebouncedValue(search);

  // Typing updates the URL only after a short pause. Waiting until the debounce has caught up
  // with the input also stops a stale value from being pushed back right after "Clear filters".
  const isSettled = debouncedSearch === search;
  useEffect(() => {
    if (isSettled && debouncedSearch !== filters.q) onChange({ q: debouncedSearch });
  }, [isSettled, debouncedSearch, filters.q, onChange]);

  // When the URL changes from outside (e.g. "Clear filters"), show the new value.
  // Done during render, not in an effect (https://react.dev/learn/you-might-not-need-an-effect).
  // Our own debounced updates are ignored so characters typed meanwhile are not lost.
  const [syncedQ, setSyncedQ] = useState(filters.q);
  if (filters.q !== syncedQ) {
    setSyncedQ(filters.q);
    if (filters.q !== debouncedSearch) setSearch(filters.q);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Label htmlFor="organization-search" className="sr-only">
          {t('filters.search')}
        </Label>
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id="organization-search"
          type="search"
          className="pl-8"
          placeholder={t('filters.searchPlaceholder')}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
        />
      </div>
      <Select
        value={filters.type ?? ALL}
        onValueChange={(value) => {
          onChange({ type: value === ALL ? undefined : (value as OrganizationResponseType) });
        }}
      >
        <SelectTrigger className="sm:w-48" aria-label={t('filters.type')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t('filters.allTypes')}</SelectItem>
          {ORGANIZATION_TYPES.map((type) => (
            <SelectItem key={type} value={type}>
              {t(`type.${type}`)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
