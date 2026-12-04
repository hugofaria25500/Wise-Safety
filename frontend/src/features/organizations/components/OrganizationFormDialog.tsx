import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/api/api-error';
import type { OrganizationResponse } from '@/api/generated/model';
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
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { applyServerErrors } from '@/lib/form-errors';
import { ORGANIZATION_TYPES } from '../hooks/useOrganizationFilters';
import {
  useCreateOrganization,
  useInvalidateOrganizations,
  useUpdateOrganization,
} from '../hooks/useOrganizations';
import {
  type OrganizationFormValues,
  organizationFormSchema,
  toOrganizationRequest,
} from '../schemas';

type OrganizationFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Edit this organization; create a new one when undefined. */
  organization?: OrganizationResponse;
};

/** Create / edit dialog. Server errors land on the right field (e.g. duplicate name). */
export function OrganizationFormDialog({
  open,
  onOpenChange,
  organization,
}: OrganizationFormDialogProps) {
  const { t } = useTranslation('organizations');
  const { t: tc } = useTranslation();
  const errorMessage = useErrorMessage();
  const createOrganization = useCreateOrganization();
  const updateOrganization = useUpdateOrganization();
  const invalidateOrganizations = useInvalidateOrganizations();
  const isEdit = organization !== undefined;
  const isPending = createOrganization.isPending || updateOrganization.isPending;

  const form = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationFormSchema),
    defaultValues: { name: '', type: 'COMPANY' },
  });
  const { errors } = form.formState;

  // Load the organization being edited (or clear the form) every time the dialog opens.
  useEffect(() => {
    if (open) {
      form.reset({ name: organization?.name ?? '', type: organization?.type ?? 'COMPANY' });
    }
  }, [open, organization, form]);

  const handleError = (error: unknown) => {
    // Someone changed or deleted it meanwhile: reload the list, close and explain.
    if (isApiError(error) && ['resource.stale', 'organization.notFound'].includes(error.code)) {
      toast.error(errorMessage(error));
      void invalidateOrganizations();
      onOpenChange(false);
      return;
    }
    applyServerErrors(error, form.setError, { 'organization.nameAlreadyExists': 'name' });
  };

  const onSubmit = form.handleSubmit((values) => {
    const close = () => {
      onOpenChange(false);
    };
    const data = toOrganizationRequest(values);
    if (isEdit) {
      updateOrganization.mutate(
        { id: organization.id, data: { ...data, version: organization.version } },
        { onSuccess: close, onError: handleError },
      );
    } else {
      createOrganization.mutate({ data }, { onSuccess: close, onError: handleError });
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
            <Controller
              control={form.control}
              name="type"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor="organization-type">{t('form.type')}</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="organization-type"
                      aria-invalid={fieldState.invalid || undefined}
                      onBlur={field.onBlur}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORGANIZATION_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {t(`type.${type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.error?.message && (
                    <FieldError>{errorMessage(fieldState.error.message)}</FieldError>
                  )}
                </Field>
              )}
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
