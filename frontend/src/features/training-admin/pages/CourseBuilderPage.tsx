import { ArrowLeftIcon, LayersIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import type { ModuleResponse } from '@/api/generated/model';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { cn } from '@/lib/utils';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { CourseHeader } from '../components/CourseHeader';
import { ItemFormDialog } from '../components/ItemFormDialog';
import { ModulePanel } from '../components/ModulePanel';
import {
  useCourse,
  useCreateModule,
  useDeleteModule,
  useInvalidateCatalog,
  useReorderModules,
  useUpdateModule,
} from '../hooks/useCatalogAdmin';
import { moveId } from '../lib/course-content';
import { moduleFormSchema, toModuleRequest } from '../schemas';

const NEW_MODULE = { title: '', description: '' };

function BackLink() {
  const { t } = useTranslation('trainingAdmin');
  return (
    <Link
      to="/admin/cursos"
      className="inline-flex items-center gap-1 rounded-sm text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4" aria-hidden />
      {t('course.back')}
    </Link>
  );
}

/** The whole course on one page: its details, then its modules in order with their lessons. */
export function CourseBuilderPage() {
  const { courseId = '' } = useParams();
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const invalidate = useInvalidateCatalog();
  const course = useCourse(courseId);
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const deleteModule = useDeleteModule();
  const reorder = useReorderModules();
  const [moduleForm, setModuleForm] = useState<{ module?: ModuleResponse }>();
  const [moduleToDelete, setModuleToDelete] = useState<ModuleResponse>();
  const editingModule = moduleForm?.module;

  if (course.isPending) {
    return <Skeleton className="h-48 w-full" role="status" aria-label={tc('loading')} />;
  }
  if (course.isError) {
    return (
      <>
        <BackLink />
        <ErrorState
          title={tc('errorState.title')}
          message={errorMessage(course.error)}
          onRetry={() => void course.refetch()}
        />
      </>
    );
  }

  const { data } = course;
  const move = (module: ModuleResponse, offset: -1 | 1) => {
    const moduleIds = moveId(
      data.modules.map((other) => other.id),
      module.id,
      offset,
    );
    reorder.mutate(
      { courseId: data.id, data: { moduleIds, version: data.version } },
      {
        onError: (error) => {
          // Someone else changed the course: show what it looks like now.
          toast.error(errorMessage(error));
          void invalidate();
        },
      },
    );
  };
  const addModule = (className?: string) => (
    <Button
      variant="outline"
      className={cn(className)}
      onClick={() => {
        setModuleForm({});
      }}
    >
      <PlusIcon aria-hidden />
      {t('modules.new')}
    </Button>
  );

  return (
    <>
      <BackLink />
      <CourseHeader course={data} />

      {data.modules.length === 0 ? (
        <EmptyState
          icon={LayersIcon}
          title={t('modules.empty.title')}
          description={t('modules.empty.description')}
          action={addModule()}
        />
      ) : (
        <>
          <ol aria-label={t('modules.listLabel')} className="space-y-4">
            {data.modules.map((module, index) => (
              <li key={module.id}>
                <ModulePanel
                  module={module}
                  number={index + 1}
                  isFirst={index === 0}
                  isLast={index === data.modules.length - 1}
                  isMoving={reorder.isPending}
                  onMove={(offset) => {
                    move(module, offset);
                  }}
                  onEdit={() => {
                    setModuleForm({ module });
                  }}
                  onDelete={() => {
                    setModuleToDelete(module);
                  }}
                />
              </li>
            ))}
          </ol>
          {addModule('w-full border-dashed')}
        </>
      )}

      <ItemFormDialog
        open={moduleForm !== undefined}
        onOpenChange={(open) => {
          if (!open) setModuleForm(undefined);
        }}
        heading={editingModule ? t('modules.editTitle') : t('modules.createTitle')}
        schema={moduleFormSchema}
        initial={
          editingModule
            ? { title: editingModule.title, description: editingModule.description }
            : NEW_MODULE
        }
        isPending={createModule.isPending || updateModule.isPending}
        save={(values, callbacks) => {
          const body = toModuleRequest(values);
          if (editingModule) {
            updateModule.mutate(
              { id: editingModule.id, data: { ...body, version: editingModule.version } },
              callbacks,
            );
          } else {
            createModule.mutate({ courseId: data.id, data: body }, callbacks);
          }
        }}
      />
      <ConfirmDeleteDialog
        title={
          moduleToDelete ? t('modules.deleteTitle', { name: moduleToDelete.title }) : undefined
        }
        description={t('modules.deleteDescription')}
        isPending={deleteModule.isPending}
        onClose={() => {
          setModuleToDelete(undefined);
        }}
        onConfirm={() => {
          if (!moduleToDelete) return;
          deleteModule.mutate(
            { id: moduleToDelete.id },
            {
              onSettled: (_data, error) => {
                if (error) toast.error(errorMessage(error));
                setModuleToDelete(undefined);
              },
            },
          );
        }}
      />
    </>
  );
}

export default CourseBuilderPage;
