import { SearchIcon, SearchXIcon } from 'lucide-react';
import { useState } from 'react';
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
import { UserStatusBadge } from '../components/UserStatusBadge';
import { MOCK_USERS, type UserStatus } from '../mock/users';

const ALL = 'ALL';
const STATUSES: UserStatus[] = ['ACTIVE', 'INVITED', 'DISABLED'];

/** The accounts, with search and a status filter. Mock data until the users API exists. */
export function AdminUsersPage() {
  const { t, i18n } = useTranslation('admin');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>(ALL);

  const query = search.trim().toLowerCase();
  const users = MOCK_USERS.filter(
    (user) =>
      (status === ALL || user.status === status) &&
      (query === '' ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)),
  );

  return (
    <>
      <PageHeader title={t('users.title')} description={t('users.description')} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Label htmlFor="user-search" className="sr-only">
            {t('users.search')}
          </Label>
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="user-search"
            type="search"
            className="pl-8"
            placeholder={t('users.searchPlaceholder')}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="sm:w-48" aria-label={t('users.statusFilter')}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t('users.allStatuses')}</SelectItem>
            {STATUSES.map((value) => (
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
