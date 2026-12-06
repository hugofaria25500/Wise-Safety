import { ArrowLeftIcon, PencilIcon, PlayCircleIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import type { LessonResponse } from '@/api/generated/model';
import { useGetModule } from '@/api/generated/training-modules-and-lessons-admin/training-modules-and-lessons-admin';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { ItemFormDialog } from '../components/ItemFormDialog';
import { LessonList } from '../components/LessonList';
import {
  useCreateLesson,
  useDeleteLesson,
  useInvalidateCatalog,
  useReorderLessons,
  useUpdateLesson,
  useUpdateModule,
} from '../hooks/useCatalogAdmin';
import { lessonFormSchema, moduleFormSchema, toLessonRequest, toModuleRequest } from '../schemas';

const NEW_LESSON = { title: '', description: '' };

/** One module: its details and its lessons, which can be added, edited, ordered and deleted. */
export function ModuleAdminPage() {
  const { moduleId = '' } = useParams();
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const invalidate = useInvalidateCatalog();
  const module = useGetModule(moduleId);
  const updateModule = useUpdateModule();
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();
  const reorder = useReorderLessons();

  const [isEditingModule, setIsEditingModule] = useState(false);
  const [lessonForm, setLessonForm] = useState<{ lesson?: LessonResponse } | undefined>();
  const [lessonToDelete, setLessonToDelete] = useState<LessonResponse>();
  const editingLesson = lessonForm?.lesson;

  if (module.isPending) {
    return <Skeleton className="h-48 w-full" role="status" aria-label={tc('loading')} />;
  }
  if (module.isError) {
    return (
      <ErrorState
        title={tc('errorState.title')}
        message={errorMessage(module.error)}
        onRetry={() => void module.refetch()}
      />
    );
  }

  const { data } = module;

  const move = (lesson: LessonResponse, offset: -1 | 1) => {
    const ids = data.lessons.map((other) => other.id);
    const from = ids.indexOf(lesson.id);
    ids.splice(from, 1);
    ids.splice(from + offset, 0, lesson.id);
    reorder.mutate(
      { moduleId: data.id, data: { lessonIds: ids, version: data.version } },
      {
        onError: (error) => {
          // Someone else changed the module: show what it looks like now.
          toast.error(errorMessage(error));
          void invalidate();
        },
      },
    );
  };

  return (
    <>
      <Link
        to="/admin/formacoes"
        className="inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden />
        {t('modulePage.back')}
      </Link>
      <PageHeader
        title={data.title}
        description={data.description || undefined}
        actions={
          <Button
            variant="outline"
            onClick={() => {
              setIsEditingModule(true);
            }}
          >
            <PencilIcon aria-hidden />
            {t('modulePage.edit')}
          </Button>
        }
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight">{t('lessons.title')}</h2>
          <Button
            onClick={() => {
              setLessonForm({});
            }}
          >
            <PlusIcon aria-hidden />
            {t('lessons.new')}
          </Button>
        </div>
        {data.lessons.length === 0 ? (
          <EmptyState
            icon={PlayCircleIcon}
            title={t('lessons.empty.title')}
            description={t('lessons.empty.description')}
          />
        ) : (
          <LessonList
            lessons={data.lessons}
            isBusy={reorder.isPending}
            onMove={move}
            onEdit={(lesson) => {
              setLessonForm({ lesson });
            }}
            onDelete={setLessonToDelete}
          />
        )}
      </section>

      <ItemFormDialog
        open={isEditingModule}
        onOpenChange={setIsEditingModule}
        heading={t('modules.editTitle')}
        schema={moduleFormSchema}
        initial={{ title: data.title, description: data.description }}
        isPending={updateModule.isPending}
        save={(values, callbacks) => {
          updateModule.mutate(
            { id: data.id, data: { ...toModuleRequest(values), version: data.version } },
            callbacks,
          );
        }}
      />
      <ItemFormDialog
        open={lessonForm !== undefined}
        onOpenChange={(open) => {
          if (!open) setLessonForm(undefined);
        }}
        heading={editingLesson ? t('lessons.editTitle') : t('lessons.createTitle')}
        schema={lessonFormSchema}
        initial={
          editingLesson
            ? { title: editingLesson.title, description: editingLesson.description }
            : NEW_LESSON
        }
        isPending={createLesson.isPending || updateLesson.isPending}
        save={(values, callbacks) => {
          const body = toLessonRequest(values);
          if (editingLesson) {
            updateLesson.mutate(
              { id: editingLesson.id, data: { ...body, version: editingLesson.version } },
              callbacks,
            );
          } else {
            createLesson.mutate({ moduleId: data.id, data: body }, callbacks);
          }
        }}
      />
      <ConfirmDeleteDialog
        title={
          lessonToDelete ? t('lessons.delete.title', { name: lessonToDelete.title }) : undefined
        }
        description={t('lessons.delete.description')}
        isPending={deleteLesson.isPending}
        onClose={() => {
          setLessonToDelete(undefined);
        }}
        onConfirm={() => {
          if (!lessonToDelete) return;
          deleteLesson.mutate(
            { id: lessonToDelete.id },
            {
              onSuccess: () => {
                setLessonToDelete(undefined);
              },
              onError: (error) => {
                toast.error(errorMessage(error));
                setLessonToDelete(undefined);
              },
            },
          );
        }}
      />
    </>
  );
}

export default ModuleAdminPage;
