import { SearchIcon, SearchXIcon, UserPlusIcon, UsersIcon } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AdminUserResponse, ListUsersStatus } from '@/api/generated/model';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Pagination } from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { DeactivateUserDialog } from '../components/DeactivateUserDialog';
import { InviteUserDialog } from '../components/InviteUserDialog';
import { UserTable } from '../components/UserTable';
import { USER_STATUSES, useUserFilters } from '../hooks/useUserFilters';
import { useReactivateUser, useResendInvitation, useUsers } from '../hooks/useUsers';

const ALL = 'ALL';

/** The accounts: search, status filter, invite, resend, deactivate and reactivate. */
export function AdminUsersPage() {
  const { t } = useTranslation('admin');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const searchId = useId();
  const { filters, setFilters, hasActiveFilters } = useUserFilters();
  const users = useUsers(filters);
  const resend = useResendInvitation();
  const reactivate = useReactivateUser();
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [toDeactivate, setToDeactivate] = useState<AdminUserResponse>();

  // Typing updates the URL only after a short pause.
  const [search, setSearch] = useState(filters.q);
  const debouncedSearch = useDebouncedValue(search);
  const isSettled = debouncedSearch === search;
  useEffect(() => {
    if (isSettled && debouncedSearch !== filters.q) setFilters({ q: debouncedSearch });
  }, [isSettled, debouncedSearch, filters.q, setFilters]);

  return (
    <>
      <PageHeader
        title={t('users.title')}
        description={t('users.description')}
        actions={
          <Button
            onClick={() => {
              setIsInviteOpen(true);
            }}
          >
            <UserPlusIcon aria-hidden />
            {t('users.invite')}
          </Button>
        }
      />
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
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
        </div>
        <Select
          value={filters.status ?? ALL}
          onValueChange={(value) => {
            setFilters({ status: value === ALL ? undefined : (value as ListUsersStatus) });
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

      {users.isPending ? (
        <div className="space-y-2" role="status" aria-label={t('users.loading')}>
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : users.isError ? (
        <ErrorState
          title={tc('errorState.title')}
          message={errorMessage(users.error)}
          onRetry={() => void users.refetch()}
        />
      ) : users.data.content.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={SearchXIcon}
            title={t('users.empty.title')}
            description={t('users.empty.description')}
          />
        ) : (
          <EmptyState icon={UsersIcon} title={t('users.none.title')} />
        )
      ) : (
        <>
          <UserTable
            users={users.data.content}
            onResend={(user) => {
              resend.mutate({ id: user.id });
            }}
            onDeactivate={setToDeactivate}
            onReactivate={(user) => {
              reactivate.mutate({ id: user.id });
            }}
          />
          <Pagination
            page={users.data.page}
            totalPages={users.data.totalPages}
            onPageChange={(page) => {
              setFilters({ page });
            }}
          />
        </>
      )}

      <InviteUserDialog open={isInviteOpen} onOpenChange={setIsInviteOpen} />
      <DeactivateUserDialog
        user={toDeactivate}
        onClose={() => {
          setToDeactivate(undefined);
        }}
      />
    </>
  );
}

export default AdminUsersPage;
