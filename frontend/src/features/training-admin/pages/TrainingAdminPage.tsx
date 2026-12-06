import { FolderTreeIcon, LayersIcon, PlusIcon } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { CategoryResponse, ModuleResponse } from '@/api/generated/model';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { CategoryFormDialog } from '../components/CategoryFormDialog';
import { CategoryTable } from '../components/CategoryTable';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { ItemFormDialog } from '../components/ItemFormDialog';
import { ModuleTable } from '../components/ModuleTable';
import {
  useCategories,
  useCreateModule,
  useDeleteCategory,
  useDeleteModule,
  useModules,
  useUpdateModule,
} from '../hooks/useCatalogAdmin';
import { moduleFormSchema, toModuleRequest } from '../schemas';

type SectionProps = {
  title: string;
  action: ReactNode;
  children: ReactNode;
};

function Section({ title, action, children }: SectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const NEW_MODULE = { title: '', description: '' };

/** Categories and modules of the training catalogue. Modules open on their own page. */
export function TrainingAdminPage() {
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const categories = useCategories();
  const modules = useModules();
  const createModule = useCreateModule();
  const updateModule = useUpdateModule();
  const deleteCategory = useDeleteCategory();
  const deleteModule = useDeleteModule();

  const [categoryForm, setCategoryForm] = useState<{ category?: CategoryResponse } | undefined>();
  const [moduleForm, setModuleForm] = useState<{ module?: ModuleResponse } | undefined>();
  const [categoryToDelete, setCategoryToDelete] = useState<CategoryResponse>();
  const [moduleToDelete, setModuleToDelete] = useState<ModuleResponse>();

  const editingModule = moduleForm?.module;

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />

      <Section
        title={t('categories.title')}
        action={
          <Button
            onClick={() => {
              setCategoryForm({});
            }}
          >
            <PlusIcon aria-hidden />
            {t('categories.new')}
          </Button>
        }
      >
        {categories.isPending ? (
          <Skeleton className="h-32 w-full" role="status" aria-label={tc('loading')} />
        ) : categories.isError ? (
          <ErrorState
            title={tc('errorState.title')}
            message={errorMessage(categories.error)}
            onRetry={() => void categories.refetch()}
          />
        ) : categories.data.content.length === 0 ? (
          <EmptyState
            icon={FolderTreeIcon}
            title={t('categories.empty.title')}
            description={t('categories.empty.description')}
          />
        ) : (
          <CategoryTable
            categories={categories.data.content}
            onEdit={(category) => {
              setCategoryForm({ category });
            }}
            onDelete={setCategoryToDelete}
          />
        )}
      </Section>

      <Section
        title={t('modules.title')}
        action={
          <Button
            onClick={() => {
              setModuleForm({});
            }}
          >
            <PlusIcon aria-hidden />
            {t('modules.new')}
          </Button>
        }
      >
        {modules.isPending ? (
          <Skeleton className="h-32 w-full" role="status" aria-label={tc('loading')} />
        ) : modules.isError ? (
          <ErrorState
            title={tc('errorState.title')}
            message={errorMessage(modules.error)}
            onRetry={() => void modules.refetch()}
          />
        ) : modules.data.content.length === 0 ? (
          <EmptyState
            icon={LayersIcon}
            title={t('modules.empty.title')}
            description={t('modules.empty.description')}
          />
        ) : (
          <ModuleTable
            modules={modules.data.content}
            onEdit={(module) => {
              setModuleForm({ module });
            }}
            onDelete={setModuleToDelete}
          />
        )}
      </Section>

      <CategoryFormDialog
        open={categoryForm !== undefined}
        onOpenChange={(open) => {
          if (!open) setCategoryForm(undefined);
        }}
        category={categoryForm?.category}
      />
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
          const data = toModuleRequest(values);
          if (editingModule) {
            updateModule.mutate(
              { id: editingModule.id, data: { ...data, version: editingModule.version } },
              callbacks,
            );
          } else {
            createModule.mutate({ data }, callbacks);
          }
        }}
      />

      <ConfirmDeleteDialog
        title={
          categoryToDelete
            ? t('categories.delete.title', { name: categoryToDelete.title })
            : undefined
        }
        description={t('categories.delete.description')}
        isPending={deleteCategory.isPending}
        onClose={() => {
          setCategoryToDelete(undefined);
        }}
        onConfirm={() => {
          if (!categoryToDelete) return;
          deleteCategory.mutate(
            { id: categoryToDelete.id },
            {
              onSuccess: () => {
                setCategoryToDelete(undefined);
              },
              onError: (error) => {
                toast.error(errorMessage(error));
                setCategoryToDelete(undefined);
              },
            },
          );
        }}
      />
      <ConfirmDeleteDialog
        title={
          moduleToDelete ? t('modules.delete.title', { name: moduleToDelete.title }) : undefined
        }
        description={t('modules.delete.description')}
        isPending={deleteModule.isPending}
        onClose={() => {
          setModuleToDelete(undefined);
        }}
        onConfirm={() => {
          if (!moduleToDelete) return;
          deleteModule.mutate(
            { id: moduleToDelete.id },
            {
              onSuccess: () => {
                setModuleToDelete(undefined);
              },
              onError: (error) => {
                toast.error(errorMessage(error));
                setModuleToDelete(undefined);
              },
            },
          );
        }}
      />
    </>
  );
}

export default TrainingAdminPage;
