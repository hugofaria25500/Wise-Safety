import { BuildingIcon, MailIcon, UserCheckIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { useListOrganizations } from '@/api/generated/organizations-admin/organizations-admin';
import { useListUsers } from '@/api/generated/users-admin/users-admin';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/lib/format';
import { StatCard } from '../components/StatCard';

const COUNT_ONLY = { size: 1 } as const;

/** Landing page of the admin area: headline numbers and the invitations still waiting. */
export function AdminOverviewPage() {
  const { t, i18n } = useTranslation('admin');
  const users = useListUsers(COUNT_ONLY);
  const active = useListUsers({ ...COUNT_ONLY, status: 'ACTIVE' });
  const invited = useListUsers({ ...COUNT_ONLY, status: 'INVITED' });
  const organizations = useListOrganizations(COUNT_ONLY);
  const pending = useListUsers({ status: 'INVITED', size: 5, sort: ['createdAt,desc'] });

  return (
    <>
      <PageHeader title={t('overview.title')} description={t('overview.description')} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <StatCard
            icon={UsersIcon}
            label={t('overview.stats.users')}
            value={users.data?.totalElements}
          />
        </li>
        <li>
          <StatCard
            icon={UserCheckIcon}
            label={t('overview.stats.active')}
            value={active.data?.totalElements}
          />
        </li>
        <li>
          <StatCard
            icon={MailIcon}
            label={t('overview.stats.invited')}
            value={invited.data?.totalElements}
          />
        </li>
        <li>
          <StatCard
            icon={BuildingIcon}
            label={t('overview.stats.organizations')}
            value={organizations.data?.totalElements}
          />
        </li>
      </ul>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{t('overview.pending.title')}</h2>
          </CardTitle>
          <CardDescription>{t('overview.pending.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          {pending.data?.content.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('overview.pending.empty')}</p>
          ) : (
            <ul className="divide-y">
              {pending.data?.content.map((user) => (
                <li key={user.id} className="flex items-center gap-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{user.displayName}</p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  </div>
                  {user.inviteExpiresAt && (
                    <span className="text-sm text-muted-foreground">
                      {t('users.expires', {
                        date: formatDateTime(user.inviteExpiresAt, i18n.language),
                      })}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/admin/utilizadores"
            className="mt-2 inline-block rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {t('overview.pending.all')}
          </Link>
        </CardContent>
      </Card>
    </>
  );
}

export default AdminOverviewPage;
