import { GraduationCapIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { CourseFormDialog } from '../components/CourseFormDialog';
import { CourseSummaryCard } from '../components/CourseSummaryCard';
import { useCourses, useCreateCourse } from '../hooks/useCatalogAdmin';
import { type CourseFormValues, toCreateCourseRequest } from '../schemas';

const NEW_COURSE: CourseFormValues = { title: '', description: '', icon: 'FIRE' };

/** Every course, as cards. A new course is created here and built on its own page. */
export function CourseListPage() {
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const courses = useCourses();
  const createCourse = useCreateCourse();
  const [isCreating, setIsCreating] = useState(false);

  return (
    <>
      <PageHeader
        title={t('list.title')}
        description={t('list.description')}
        actions={
          <Button
            onClick={() => {
              setIsCreating(true);
            }}
          >
            <PlusIcon aria-hidden />
            {t('list.new')}
          </Button>
        }
      />

      {courses.isPending ? (
        <Skeleton className="h-40 w-full" role="status" aria-label={tc('loading')} />
      ) : courses.isError ? (
        <ErrorState
          title={tc('errorState.title')}
          message={errorMessage(courses.error)}
          onRetry={() => void courses.refetch()}
        />
      ) : courses.data.content.length === 0 ? (
        <EmptyState
          icon={GraduationCapIcon}
          title={t('list.empty.title')}
          description={t('list.empty.description')}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {courses.data.content.map((course) => (
            <li key={course.id} className="relative">
              <CourseSummaryCard course={course} />
            </li>
          ))}
        </ul>
      )}

      <CourseFormDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        heading={t('course.createTitle')}
        description={t('course.createDescription')}
        initial={NEW_COURSE}
        isPending={createCourse.isPending}
        save={(values, callbacks) => {
          createCourse.mutate(
            { data: toCreateCourseRequest(values) },
            {
              onSuccess: (course) => {
                callbacks.onSuccess();
                void navigate(`/admin/cursos/${course.id}`);
              },
              onError: callbacks.onError,
            },
          );
        }}
      />
    </>
  );
}

export default CourseListPage;
