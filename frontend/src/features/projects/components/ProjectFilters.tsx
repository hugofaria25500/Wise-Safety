import { SearchIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ProjectResponseStatus } from '@/api/generated/model';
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
import type { ProjectFilters as Filters } from '../hooks/useProjectFilters';

const ALL = 'ALL';

type ProjectFiltersProps = {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
};

export function ProjectFilters({ filters, onChange }: ProjectFiltersProps) {
  const { t } = useTranslation('projects');
  const [search, setSearch] = useState(filters.q);
  const debouncedSearch = useDebouncedValue(search);

  // Typing updates the URL only after a short pause.
  useEffect(() => {
    if (debouncedSearch !== filters.q) onChange({ q: debouncedSearch });
  }, [debouncedSearch, filters.q, onChange]);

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
        <Label htmlFor="project-search" className="sr-only">
          {t('filters.search')}
        </Label>
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id="project-search"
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
        value={filters.status ?? ALL}
        onValueChange={(value) => {
          onChange({ status: value === ALL ? undefined : (value as ProjectResponseStatus) });
        }}
      >
        <SelectTrigger className="sm:w-48" aria-label={t('filters.status')}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t('filters.all')}</SelectItem>
          <SelectItem value="ACTIVE">{t('status.ACTIVE')}</SelectItem>
          <SelectItem value="ARCHIVED">{t('status.ARCHIVED')}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
