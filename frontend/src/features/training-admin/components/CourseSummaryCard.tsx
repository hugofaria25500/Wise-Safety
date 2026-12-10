import { TriangleAlertIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { CourseSummary } from '@/api/generated/model';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CourseIcon } from '@/features/training';
import { useSizeSummary } from '../hooks/useSizeSummary';
import { CourseStatusBadge } from './CourseStatusBadge';

type CourseSummaryCardProps = { course: CourseSummary };

/** A course in the admin list: what it is, how big it is and what is still missing. */
export function CourseSummaryCard({ course }: CourseSummaryCardProps) {
  const { t } = useTranslation('trainingAdmin');
  const sizeSummary = useSizeSummary();

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="mb-2 flex items-start justify-between gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-highlight/10 text-highlight">
            <CourseIcon icon={course.icon} className="size-5" />
          </span>
          <CourseStatusBadge status={course.status} />
        </div>
        <CardTitle className="text-lg">
          <Link
            to={`/admin/cursos/${course.id}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {course.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">{course.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-muted-foreground">
          {sizeSummary({ modules: course.moduleCount, lessons: course.lessonCount })}
        </span>
        {course.lessonsWithoutVideo > 0 && (
          <Badge variant="warning">
            <TriangleAlertIcon aria-hidden />
            {t('list.withoutVideo', { count: course.lessonsWithoutVideo })}
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}
