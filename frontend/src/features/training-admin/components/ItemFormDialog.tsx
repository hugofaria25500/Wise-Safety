import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';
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
import type { LessonFormValues, ModuleFormValues } from '../schemas';

type Values = ModuleFormValues | LessonFormValues;

export type SaveCallbacks = { onSuccess: () => void; onError: (error: unknown) => void };

type ItemFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  heading: string;
  /** Validates the form; modules and lessons have the same fields but different error codes. */
  schema: z.ZodType<Values, Values>;
  initial: Values;
  isPending: boolean;
  /** Sends the values. The dialog closes on success and shows server errors on failure. */
  save: (values: Values, callbacks: SaveCallbacks) => void;
};

/**
 * A title and a description: the form of a module and of a lesson. The form is mounted only while
 * the dialog is open, so it starts from `initial` each time and a re-render of the page never
 * resets what the person typed or the errors from the server.
 */
export function ItemFormDialog({ open, onOpenChange, ...formProps }: ItemFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <ItemForm
          onClose={() => {
            onOpenChange(false);
          }}
          {...formProps}
        />
      </DialogContent>
    </Dialog>
  );
}

type ItemFormProps = Omit<ItemFormDialogProps, 'open' | 'onOpenChange'> & { onClose: () => void };

function ItemForm({ heading, schema, initial, isPending, save, onClose: close }: ItemFormProps) {
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial });
  const { errors } = form.formState;
  const handleError = useSubmitErrors(form.setError, close);

  const onSubmit = form.handleSubmit((values) => {
    save(values, { onSuccess: close, onError: handleError });
  });

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-6">
      <DialogHeader>
        <DialogTitle>{heading}</DialogTitle>
        <DialogDescription>{t('form.description')}</DialogDescription>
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
          rows={4}
          error={errors.description}
          {...form.register('description')}
        />
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={close}>
          {tc('actions.cancel')}
        </Button>
        <Button type="submit" disabled={isPending}>
          {tc('actions.save')}
        </Button>
      </DialogFooter>
    </form>
  );
}
