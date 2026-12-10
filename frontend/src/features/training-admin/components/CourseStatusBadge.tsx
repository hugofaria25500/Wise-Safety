import { useTranslation } from 'react-i18next';
import type { CourseResponseStatus } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';

type CourseStatusBadgeProps = { status: CourseResponseStatus };

/** Published or draft, in the same colours everywhere in the admin. */
export function CourseStatusBadge({ status }: CourseStatusBadgeProps) {
  const { t } = useTranslation('trainingAdmin');
  return (
    <Badge variant={status === 'PUBLISHED' ? 'success' : 'secondary'}>
      {t(`status.${status}`)}
    </Badge>
  );
}
