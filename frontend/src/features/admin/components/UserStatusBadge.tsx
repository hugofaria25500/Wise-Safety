import { useTranslation } from 'react-i18next';
import type { AdminUserResponseStatus } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';

const VARIANTS = { ACTIVE: 'success', INVITED: 'warning', DISABLED: 'secondary' } as const;

export function UserStatusBadge({ status }: { status: AdminUserResponseStatus }) {
  const { t } = useTranslation('admin');
  return <Badge variant={VARIANTS[status]}>{t(`users.status.${status}`)}</Badge>;
}
