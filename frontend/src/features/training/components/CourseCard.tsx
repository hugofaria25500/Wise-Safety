import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { courseProgress, modulesOfCourse } from '../progress';
import type { Catalog, Course } from '../types';
import { CourseIcon } from './CourseIcon';
import { ProgressBar } from './ProgressBar';

type CourseCardProps = { catalog: Catalog; course: Course };

export function CourseCard({ catalog, course }: CourseCardProps) {
  const { t } = useTranslation('training');
  return (
    <Card className="h-full">
      <CardHeader>
        <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-highlight/10 text-highlight">
          <CourseIcon icon={course.icon} className="size-5" />
        </span>
        <CardTitle className="text-lg">
          <Link
            to={`/formacao/cursos/${course.id}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {course.title}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">{course.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto space-y-3">
        <p className="text-sm text-muted-foreground">
          {t('course.modules', { count: modulesOfCourse(catalog, course).length })}
        </p>
        <ProgressBar progress={courseProgress(catalog, course)} label={course.title} />
      </CardContent>
    </Card>
  );
}
