import { useTranslation } from 'react-i18next';
import type { AdminUserResponse } from '@/api/generated/model';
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
import { useDeactivateUser } from '../hooks/useUsers';

type DeactivateUserDialogProps = {
  /** The account to switch off; the dialog is open while this is set. */
  user: AdminUserResponse | undefined;
  onClose: () => void;
};

/** Switching an account off asks for confirmation: the person loses access at once. */
export function DeactivateUserDialog({ user, onClose }: DeactivateUserDialogProps) {
  const { t } = useTranslation('admin');
  const { t: tc } = useTranslation();
  const deactivate = useDeactivateUser();

  return (
    <AlertDialog
      open={user !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('deactivate.title', { name: user?.displayName })}</AlertDialogTitle>
          <AlertDialogDescription>{t('deactivate.description')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tc('actions.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            disabled={deactivate.isPending}
            onClick={(event) => {
              event.preventDefault();
              if (user) deactivate.mutate({ id: user.id }, { onSettled: onClose });
            }}
          >
            {t('deactivate.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
