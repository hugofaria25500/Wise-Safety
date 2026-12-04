import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/api/api-error';
import type { ProjectResponse } from '@/api/generated/model';
import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FieldGroup } from '@/components/ui/field';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { applyServerErrors } from '@/lib/form-errors';
import { useCreateProject, useInvalidateProjects, useUpdateProject } from '../hooks/useProjects';
import { type ProjectFormValues, projectFormSchema, toProjectRequest } from '../schemas';

type ProjectFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Edit this project; create a new one when undefined. */
  project?: ProjectResponse;
};

/** Create / edit dialog. Server errors land on the right field (e.g. duplicate name). */
export function ProjectFormDialog({ open, onOpenChange, project }: ProjectFormDialogProps) {
  const { t } = useTranslation('projects');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const invalidateProjects = useInvalidateProjects();
  const isEdit = project !== undefined;
  const isPending = createProject.isPending || updateProject.isPending;

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: { name: '', description: '' },
  });
  const { errors } = form.formState;

  // Load the project being edited (or clear the form) every time the dialog opens.
  useEffect(() => {
    if (open) {
      form.reset({ name: project?.name ?? '', description: project?.description ?? '' });
    }
  }, [open, project, form]);

  const handleError = (error: unknown) => {
    // Someone changed/archived the project meanwhile: reload the list, close and explain.
    if (isApiError(error) && ['resource.stale', 'project.archived'].includes(error.code)) {
      toast.error(errorMessage(error));
      void invalidateProjects();
      onOpenChange(false);
      return;
    }
    applyServerErrors(error, form.setError, { 'project.nameAlreadyExists': 'name' });
  };

  const onSubmit = form.handleSubmit((values) => {
    const close = () => {
      onOpenChange(false);
    };
    const data = toProjectRequest(values);
    if (isEdit) {
      updateProject.mutate(
        { id: project.id, data: { ...data, version: project.version } },
        { onSuccess: close, onError: handleError },
      );
    } else {
      createProject.mutate({ data }, { onSuccess: close, onError: handleError });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-6">
          <DialogHeader>
            <DialogTitle>{isEdit ? t('form.editTitle') : t('form.createTitle')}</DialogTitle>
            <DialogDescription>{t('form.description')}</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <FormAlert code={errors.root?.server?.message} />
            <TextField
              label={t('form.name')}
              autoComplete="off"
              error={errors.name}
              {...form.register('name')}
            />
            <TextField
              label={t('form.descriptionField')}
              description={t('form.descriptionHint')}
              multiline
              rows={4}
              error={errors.description}
              {...form.register('description')}
            />
          </FieldGroup>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {tc('actions.cancel')}
            </Button>
            <Button type="submit" disabled={isPending}>
              {tc('actions.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
