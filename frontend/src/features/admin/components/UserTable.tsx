import { MailIcon, UserCheckIcon, UserXIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AdminUserResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, formatDateTime } from '@/lib/format';
import { useAuthStore } from '@/stores/auth-store';
import { UserStatusBadge } from './UserStatusBadge';

type UserTableProps = {
  users: AdminUserResponse[];
  onResend: (user: AdminUserResponse) => void;
  onDeactivate: (user: AdminUserResponse) => void;
  onReactivate: (user: AdminUserResponse) => void;
};

export function UserTable({ users, onResend, onDeactivate, onReactivate }: UserTableProps) {
  const { t, i18n } = useTranslation('admin');
  const currentUserId = useAuthStore((state) => state.user?.id);

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('users.columns.name')}</TableHead>
            <TableHead className="hidden md:table-cell">
              {t('users.columns.organization')}
            </TableHead>
            <TableHead>{t('users.columns.status')}</TableHead>
            <TableHead className="hidden lg:table-cell">{t('users.columns.lastLogin')}</TableHead>
            <TableHead className="text-right">
              <span className="sr-only">{t('users.columns.actions')}</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <p className="font-medium">{user.displayName}</p>
                <p className="text-muted-foreground">{user.email}</p>
              </TableCell>
              <TableCell className="hidden md:table-cell">{user.organizationName ?? '—'}</TableCell>
              <TableCell>
                <UserStatusBadge status={user.status} />
                {user.status === 'INVITED' && user.inviteExpiresAt && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {t('users.expires', {
                      date: formatDateTime(user.inviteExpiresAt, i18n.language),
                    })}
                  </p>
                )}
              </TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">
                {user.lastLoginAt ? formatDate(user.lastLoginAt, i18n.language) : t('users.never')}
              </TableCell>
              <TableCell className="text-right">
                {user.status === 'INVITED' && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('users.actions.resend', { name: user.displayName })}
                    onClick={() => {
                      onResend(user);
                    }}
                  >
                    <MailIcon aria-hidden />
                  </Button>
                )}
                {user.status !== 'DISABLED' && user.id !== currentUserId && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('users.actions.deactivate', { name: user.displayName })}
                    onClick={() => {
                      onDeactivate(user);
                    }}
                  >
                    <UserXIcon aria-hidden />
                  </Button>
                )}
                {user.status === 'DISABLED' && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t('users.actions.reactivate', { name: user.displayName })}
                    onClick={() => {
                      onReactivate(user);
                    }}
                  >
                    <UserCheckIcon aria-hidden />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
