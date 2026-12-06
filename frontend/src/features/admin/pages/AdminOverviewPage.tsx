import { BuildingIcon, MailIcon, UserCheckIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/format';
import { SampleDataNotice } from '../components/SampleDataNotice';
import { StatCard } from '../components/StatCard';
import { UserStatusBadge } from '../components/UserStatusBadge';
import { MOCK_USERS, type UserStatus } from '../mock/users';

/** Landing page of the admin area: headline numbers and the latest sign-ins. Mock data for now. */
export function AdminOverviewPage() {
  const { t, i18n } = useTranslation('admin');
  const countByStatus = (status: UserStatus) =>
    MOCK_USERS.filter((u) => u.status === status).length;
  const organizations = new Set(MOCK_USERS.map((user) => user.organization)).size;
  const recent = MOCK_USERS.filter((user) => user.lastLoginAt)
    .sort((a, b) => (b.lastLoginAt ?? '').localeCompare(a.lastLoginAt ?? ''))
    .slice(0, 4);

  return (
    <>
      <PageHeader title={t('overview.title')} description={t('overview.description')} />
      <SampleDataNotice />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <StatCard icon={UsersIcon} label={t('overview.stats.users')} value={MOCK_USERS.length} />
        </li>
        <li>
          <StatCard
            icon={UserCheckIcon}
            label={t('overview.stats.active')}
            value={countByStatus('ACTIVE')}
          />
        </li>
        <li>
          <StatCard
            icon={MailIcon}
            label={t('overview.stats.invited')}
            value={countByStatus('INVITED')}
          />
        </li>
        <li>
          <StatCard
            icon={BuildingIcon}
            label={t('overview.stats.organizations')}
            value={organizations}
          />
        </li>
      </ul>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{t('overview.recent.title')}</h2>
          </CardTitle>
          <CardDescription>{t('overview.recent.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {recent.map((user) => (
              <li key={user.id} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{user.organization}</p>
                </div>
                <span className="hidden text-sm text-muted-foreground sm:block">
                  {user.lastLoginAt && formatDate(user.lastLoginAt, i18n.language)}
                </span>
                <UserStatusBadge status={user.status} />
              </li>
            ))}
          </ul>
          <Link
            to="/admin/utilizadores"
            className="mt-2 inline-block rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('overview.recent.all')}
          </Link>
        </CardContent>
      </Card>
    </>
  );
}

export default AdminOverviewPage;
