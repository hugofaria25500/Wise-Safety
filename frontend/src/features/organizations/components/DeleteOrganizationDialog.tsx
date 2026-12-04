import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { OrganizationResponse } from '@/api/generated/model';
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
import { useDeleteOrganization } from '../hooks/useOrganizations';

type DeleteOrganizationDialogProps = {
  /** The organization to delete; the dialog is open while this is set. */
  organization: OrganizationResponse | undefined;
  onClose: () => void;
};

/**
 * Destructive actions always ask for confirmation. The backend refuses (422
 * `organization.hasUsers`) while users still belong to it; that error is shown as a toast.
 */
export function DeleteOrganizationDialog({ organization, onClose }: DeleteOrganizationDialogProps) {
  const { t } = useTranslation('organizations');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const deleteOrganization = useDeleteOrganization();

  const confirm = () => {
    if (!organization) return;
    deleteOrganization.mutate(
      { id: organization.id },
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
      open={organization !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t('delete.title', { name: organization?.name ?? '' })}
          </AlertDialogTitle>
          <AlertDialogDescription>{t('delete.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tc('actions.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteOrganization.isPending}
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
