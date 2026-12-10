import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { LessonResponse, ModuleResponse } from '@/api/generated/model';
import { Button } from '@/components/ui/button';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import {
  useCreateLesson,
  useDeleteLesson,
  useInvalidateCatalog,
  useReorderLessons,
  useUpdateLesson,
} from '../hooks/useCatalogAdmin';
import { moveId } from '../lib/course-content';
import { lessonFormSchema, toLessonRequest } from '../schemas';
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog';
import { ItemFormDialog } from './ItemFormDialog';
import { LessonList } from './LessonList';

const NEW_LESSON = { title: '', description: '' };

type ModuleLessonsProps = { module: ModuleResponse };

/** The lessons of a module, in order: add, edit, move and delete them, with their videos. */
export function ModuleLessons({ module }: ModuleLessonsProps) {
  const { t } = useTranslation('trainingAdmin');
  const errorMessage = useErrorMessage();
  const invalidate = useInvalidateCatalog();
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();
  const reorder = useReorderLessons();
  const [lessonForm, setLessonForm] = useState<{ lesson?: LessonResponse }>();
  const [lessonToDelete, setLessonToDelete] = useState<LessonResponse>();
  const editingLesson = lessonForm?.lesson;

  const move = (lesson: LessonResponse, offset: -1 | 1) => {
    const lessonIds = moveId(
      module.lessons.map((other) => other.id),
      lesson.id,
      offset,
    );
    reorder.mutate(
      { moduleId: module.id, data: { lessonIds, version: module.version } },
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
    <div className="space-y-3 p-4">
      {module.lessons.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('lessons.empty')}</p>
      ) : (
        <LessonList
          lessons={module.lessons}
          isBusy={reorder.isPending}
          onMove={move}
          onEdit={(lesson) => {
            setLessonForm({ lesson });
          }}
          onDelete={setLessonToDelete}
        />
      )}
      <Button
        variant="outline"
        size="sm"
        aria-label={t('lessons.newIn', { name: module.title })}
        onClick={() => {
          setLessonForm({});
        }}
      >
        <PlusIcon aria-hidden />
        {t('lessons.new')}
      </Button>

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
          const data = toLessonRequest(values);
          if (editingLesson) {
            updateLesson.mutate(
              { id: editingLesson.id, data: { ...data, version: editingLesson.version } },
              callbacks,
            );
          } else {
            createLesson.mutate({ moduleId: module.id, data }, callbacks);
          }
        }}
      />
      <ConfirmDeleteDialog
        title={
          lessonToDelete ? t('lessons.deleteTitle', { name: lessonToDelete.title }) : undefined
        }
        description={t('lessons.deleteDescription')}
        isPending={deleteLesson.isPending}
        onClose={() => {
          setLessonToDelete(undefined);
        }}
        onConfirm={() => {
          if (!lessonToDelete) return;
          deleteLesson.mutate(
            { id: lessonToDelete.id },
            {
              onSettled: (_data, error) => {
                if (error) toast.error(errorMessage(error));
                setLessonToDelete(undefined);
              },
            },
          );
        }}
      />
    </div>
  );
}
