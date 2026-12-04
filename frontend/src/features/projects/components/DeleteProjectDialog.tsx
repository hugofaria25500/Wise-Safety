import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { ProjectResponse } from '@/api/generated/model';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { useDeleteProject } from '../hooks/useProjects';

type DeleteProjectDialogProps = {
  /** The project to delete; the dialog is open while this is set. */
  project: ProjectResponse | undefined;
  onClose: () => void;
};

/** Destructive actions always ask for confirmation. */
export function DeleteProjectDialog({ project, onClose }: DeleteProjectDialogProps) {
  const { t } = useTranslation('projects');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const deleteProject = useDeleteProject();

  const confirm = () => {
    if (!project) return;
    deleteProject.mutate(
      { id: project.id },
      {
        onSuccess: onClose,
        onError: (error) => {
          toast.error(errorMessage(error));
          onClose();
        },
      },
    );
  };

  return (
    <AlertDialog
      open={project !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('delete.title', { name: project?.name ?? '' })}</AlertDialogTitle>
          <AlertDialogDescription>{t('delete.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tc('actions.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteProject.isPending}
            onClick={(event) => {
              event.preventDefault(); // keep the dialog open until the request finishes
              confirm();
            }}
          >
            {t('delete.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
