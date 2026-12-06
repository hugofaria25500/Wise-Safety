import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import type { UserStatus } from '../mock/users';

const VARIANTS = { ACTIVE: 'success', INVITED: 'warning', DISABLED: 'secondary' } as const;

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const { t } = useTranslation('admin');
  return <Badge variant={VARIANTS[status]}>{t(`users.status.${status}`)}</Badge>;
}
