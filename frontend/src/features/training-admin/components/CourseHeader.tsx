import { PencilIcon, SendIcon, Trash2Icon, TriangleAlertIcon, Undo2Icon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import type { CourseResponse } from '@/api/generated/model';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { CourseIcon } from '@/features/training';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import {
  useDeleteCourse,
  useInvalidateCatalog,
  useSetCourseStatus,
  useUpdateCourse,
} from '../hooks/useCatalogAdmin';
import { useSizeSummary } from '../hooks/useSizeSummary';
import { hasVideo, lessonsOfCourse, totalSeconds } from '../lib/course-content';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { CourseFormDialog } from './CourseFormDialog';
import { CourseStatusBadge } from './CourseStatusBadge';

type CourseHeaderProps = { course: CourseResponse };

/** The top of the course page: what the course is, its size, and edit, publish and delete. */
export function CourseHeader({ course }: CourseHeaderProps) {
  const { t } = useTranslation('trainingAdmin');
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const sizeSummary = useSizeSummary();
  const invalidate = useInvalidateCatalog();
  const updateCourse = useUpdateCourse();
  const setStatus = useSetCourseStatus();
  const deleteCourse = useDeleteCourse();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const lessons = lessonsOfCourse(course);
  const missingVideos = lessons.filter((lesson) => !hasVideo(lesson)).length;
  const isPublished = course.status === 'PUBLISHED';
  const details = { title: course.title, description: course.description, icon: course.icon };

  const toggleStatus = () => {
    setStatus.mutate(
      {
        id: course.id,
        data: { ...details, status: isPublished ? 'DRAFT' : 'PUBLISHED', version: course.version },
      },
      {
        onError: (error) => {
          // Someone else changed the course: show what it looks like now.
          toast.error(errorMessage(error));
          void invalidate();
        },
      },
    );
  };

  return (
    <>
      <PageHeader
        title={course.title}
        description={course.description || undefined}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditing(true);
              }}
            >
              <PencilIcon aria-hidden />
              {t('course.edit')}
            </Button>
            <Button
              variant={isPublished ? 'outline' : 'default'}
              disabled={setStatus.isPending}
              onClick={toggleStatus}
            >
              {isPublished ? <Undo2Icon aria-hidden /> : <SendIcon aria-hidden />}
              {isPublished ? t('course.unpublish') : t('course.publish')}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleting(true);
              }}
            >
              <Trash2Icon aria-hidden />
              {t('course.delete')}
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CourseIcon icon={course.icon} className="size-4 text-highlight" />
          {t(`icon.${course.icon}`)}
        </span>
        <CourseStatusBadge status={course.status} />
        <span>
          {sizeSummary({
            modules: course.modules.length,
            lessons: lessons.length,
            seconds: totalSeconds(lessons),
          })}
        </span>
      </div>
      {missingVideos > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm">
          <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t('course.missingVideos', { count: missingVideos })}
        </p>
      )}

      <CourseFormDialog
        open={isEditing}
        onOpenChange={setIsEditing}
        heading={t('course.editTitle')}
        description={t('form.description')}
        initial={details}
        isPending={updateCourse.isPending}
        save={(values, callbacks) => {
          updateCourse.mutate(
            {
              id: course.id,
              data: { ...values, status: course.status, version: course.version },
            },
            callbacks,
          );
        }}
      />
      <ConfirmDeleteDialog
        title={isDeleting ? t('course.deleteTitle', { name: course.title }) : undefined}
        description={t('course.deleteDescription')}
        isPending={deleteCourse.isPending}
        onClose={() => {
          setIsDeleting(false);
        }}
        onConfirm={() => {
          deleteCourse.mutate(
            { id: course.id },
            {
              onSuccess: () => {
                void navigate('/admin/cursos');
              },
              onError: (error) => {
                toast.error(errorMessage(error));
                setIsDeleting(false);
              },
            },
          );
        }}
      />
    </>
  );
}
