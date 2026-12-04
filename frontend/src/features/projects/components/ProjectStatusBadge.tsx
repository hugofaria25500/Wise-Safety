import { useTranslation } from 'react-i18next';
import type { ProjectResponseStatus } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';

export function ProjectStatusBadge({ status }: { status: ProjectResponseStatus }) {
  const { t } = useTranslation('projects');
  return (
    <Badge variant={status === 'ACTIVE' ? 'success' : 'secondary'}>{t(`status.${status}`)}</Badge>
  );
}
