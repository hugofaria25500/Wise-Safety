import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { CategoryResponse } from '@/api/generated/model';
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
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateCategory, useModules, useUpdateCategory } from '../hooks/useCatalogAdmin';
import { useSubmitErrors } from '../hooks/useSubmitErrors';
import {
  CATEGORY_ICONS,
  CATEGORY_STATUSES,
  type CategoryFormValues,
  categoryFormSchema,
  toCategoryRequest,
} from '../schemas';
import { ModulePicker } from './ModulePicker';

type CategoryFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Edit this category; create a new one when undefined. */
  category?: CategoryResponse;
};

const EMPTY: CategoryFormValues = {
  title: '',
  description: '',
  icon: 'FIRE',
  status: 'DRAFT',
  moduleIds: [],
};

/** Create / edit a category, including which modules it has and in what order. */
export function CategoryFormDialog({ open, onOpenChange, category }: CategoryFormDialogProps) {
  const { t } = useTranslation('trainingAdmin');
  const { t: tc } = useTranslation();
  const modules = useModules();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const isEdit = category !== undefined;
  const isPending = createCategory.isPending || updateCategory.isPending;

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: EMPTY,
  });
  const { errors } = form.formState;
  const close = () => {
    onOpenChange(false);
  };
  const handleError = useSubmitErrors(form.setError, close);

  // Load the category being edited (or clear the form) every time the dialog opens.
  useEffect(() => {
    if (open) {
      form.reset(
        category
          ? {
              title: category.title,
              description: category.description,
              icon: category.icon,
              status: category.status,
              moduleIds: category.moduleIds,
            }
          : EMPTY,
      );
    }
  }, [open, category, form]);

  const onSubmit = form.handleSubmit((values) => {
    const callbacks = { onSuccess: close, onError: handleError };
    const data = toCategoryRequest(values);
    if (isEdit) {
      updateCategory.mutate(
        { id: category.id, data: { ...data, version: category.version } },
        callbacks,
      );
    } else {
      createCategory.mutate({ data }, callbacks);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-6">
          <DialogHeader>
            <DialogTitle>
              {isEdit ? t('categories.editTitle') : t('categories.createTitle')}
            </DialogTitle>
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
              rows={3}
              error={errors.description}
              {...form.register('description')}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="icon"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="category-icon">{t('form.icon')}</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="category-icon" onBlur={field.onBlur}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_ICONS.map((icon) => (
                          <SelectItem key={icon} value={icon}>
                            {t(`icon.${icon}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="status"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="category-status">{t('form.status')}</FieldLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="category-status" onBlur={field.onBlur}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {t(`status.${status}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              />
            </div>
            <Controller
              control={form.control}
              name="moduleIds"
              render={({ field }) => (
                <ModulePicker
                  modules={modules.data?.content ?? []}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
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
      </DialogContent>
    </Dialog>
  );
}
