import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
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
import { useSubmitErrors } from '../hooks/useSubmitErrors';
import { type CourseFormValues, courseFormSchema } from '../schemas';
import { CourseIconPicker } from './CourseIconPicker';
import type { SaveCallbacks } from './ItemFormDialog';

type CourseFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  description: string;
  initial: CourseFormValues;
  isPending: boolean;
  /** Sends the values. The dialog closes on success and shows server errors on failure. */
  save: (values: CourseFormValues, callbacks: SaveCallbacks) => void;
};

/**
 * Title, description and icon of a course. Like `ItemFormDialog`, the form is mounted only while
 * the dialog is open, so it starts from `initial` each time.
 */
export function CourseFormDialog({ open, onOpenChange, ...formProps }: CourseFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-svh overflow-y-auto">
        <CourseForm
          onClose={() => {
            onOpenChange(false);
          }}
          {...formProps}
        />
      </DialogContent>
    </Dialog>
  );
}

type CourseFormProps = Omit<CourseFormDialogProps, 'open' | 'onOpenChange'> & {
  onClose: () => void;
};

function CourseForm({ heading, description, initial, isPending, save, onClose }: CourseFormProps) {
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: initial,
  });
  const { errors } = form.formState;
  const handleError = useSubmitErrors(form.setError, onClose);

  const onSubmit = form.handleSubmit((values) => {
    save(values, { onSuccess: onClose, onError: handleError });
  });

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-6">
      <DialogHeader>
        <DialogTitle>{heading}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <FormAlert code={errors.root?.server?.message} />
        <TextField
          label={t('form.title')}
          autoComplete="off"
          error={errors.title}
          {...form.register('title')}
        />
        <TextField
          label={t('form.descriptionLabel')}
          multiline
          rows={3}
          error={errors.description}
          {...form.register('description')}
        />
        <CourseIconPicker {...form.register('icon')} />
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          {tc('actions.cancel')}
        </Button>
        <Button type="submit" disabled={isPending}>
          {tc('actions.save')}
        </Button>
      </DialogFooter>
    </form>
  );
}
