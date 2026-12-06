import { SearchIcon, SearchXIcon } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate } from '@/lib/format';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { UserStatusBadge } from '../components/UserStatusBadge';
import { useUserFilters } from '../hooks/useUserFilters';
import { MOCK_USERS, USER_STATUSES, type UserStatus } from '../mock/users';

const ALL = 'ALL';

/** The accounts, with search and a status filter. Sample data until the users API exists. */
export function AdminUsersPage() {
  const { t, i18n } = useTranslation('admin');
  const { filters, setFilters } = useUserFilters();
  const searchId = useId();

  const query = filters.q.trim().toLowerCase();
  const users = MOCK_USERS.filter(
    (user) =>
      (filters.status === undefined || user.status === filters.status) &&
      (query === '' ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)),
  );

  return (
    <>
      <PageHeader title={t('users.title')} description={t('users.description')} />
      <SampleDataNotice />
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Label htmlFor={searchId} className="sr-only">
            {t('users.search')}
          </Label>
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id={searchId}
            type="search"
            className="pl-8"
            placeholder={t('users.searchPlaceholder')}
            value={filters.q}
            onChange={(event) => {
              setFilters({ q: event.target.value });
            }}
          />
        </div>
        <Select
          value={filters.status ?? ALL}
          onValueChange={(value) => {
            setFilters({ status: value === ALL ? undefined : (value as UserStatus) });
          }}
        >
          <SelectTrigger className="sm:w-48" aria-label={t('users.statusFilter')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('users.allStatuses')}</SelectItem>
            {USER_STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`users.status.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {users.length === 0 ? (
        <EmptyState
          icon={SearchXIcon}
          title={t('users.empty.title')}
          description={t('users.empty.description')}
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('users.columns.name')}</TableHead>
                <TableHead className="hidden md:table-cell">
                  {t('users.columns.organization')}
                </TableHead>
                <TableHead>{t('users.columns.status')}</TableHead>
                <TableHead className="hidden lg:table-cell">
                  {t('users.columns.lastLogin')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-muted-foreground">{user.email}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{user.organization}</TableCell>
                  <TableCell>
                    <UserStatusBadge status={user.status} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {user.lastLoginAt
                      ? formatDate(user.lastLoginAt, i18n.language)
                      : t('users.never')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}

export default AdminUsersPage;
