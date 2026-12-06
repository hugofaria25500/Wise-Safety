import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useListOrganizations } from '@/api/generated/organizations-admin/organizations-admin';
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
import { applyServerErrors } from '@/lib/form-errors';
import { useInviteUser } from '../hooks/useUsers';
import {
  INVITE_LANGUAGES,
  type InviteFormValues,
  NO_ORGANIZATION,
  inviteFormSchema,
  toInviteRequest,
} from '../schemas';

type InviteUserDialogProps = { open: boolean; onOpenChange: (open: boolean) => void };

const EMPTY_FORM: InviteFormValues = {
  displayName: '',
  email: '',
  organizationId: NO_ORGANIZATION,
  language: 'pt-PT',
};

/** Invites someone by email. The access becomes valid when they accept it within 72 hours. */
export function InviteUserDialog({ open, onOpenChange }: InviteUserDialogProps) {
  const { t } = useTranslation('admin');
  const { t: tc } = useTranslation();
  const invite = useInviteUser();
  const organizations = useListOrganizations({ size: 100, sort: ['name,asc'] });
  const form = useForm<InviteFormValues>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: EMPTY_FORM,
  });
  const { errors } = form.formState;

  useEffect(() => {
    if (open) form.reset(EMPTY_FORM);
  }, [open, form]);

  const onSubmit = form.handleSubmit((values) => {
    invite.mutate(
      { data: toInviteRequest(values) },
      {
        onSuccess: (user) => {
          // With email disabled (testing) the account is active at once; otherwise it waits.
          toast.success(
            user.status === 'ACTIVE'
              ? t('toast.createdActive', { email: user.email })
              : t('toast.invited', { email: user.email }),
          );
          onOpenChange(false);
        },
        onError: (error) => {
          applyServerErrors(error, form.setError, { 'user.emailAlreadyUsed': 'email' });
        },
      },
    );
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={(event) => void onSubmit(event)} noValidate className="space-y-6">
          <DialogHeader>
            <DialogTitle>{t('invite.title')}</DialogTitle>
            <DialogDescription>{t('invite.description')}</DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <FormAlert code={errors.root?.server?.message} />
            <TextField
              label={t('invite.name')}
              autoComplete="off"
              error={errors.displayName}
              {...form.register('displayName')}
            />
            <TextField
              label={t('invite.email')}
              type="email"
              autoComplete="off"
              error={errors.email}
              {...form.register('email')}
            />
            <Controller
              control={form.control}
              name="organizationId"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="invite-organization">{t('invite.organization')}</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="invite-organization" onBlur={field.onBlur}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_ORGANIZATION}>{t('invite.noOrganization')}</SelectItem>
                      {organizations.data?.content.map((organization) => (
                        <SelectItem key={organization.id} value={organization.id}>
                          {organization.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="language"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="invite-language">{t('invite.language')}</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="invite-language" onBlur={field.onBlur}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INVITE_LANGUAGES.map((language) => (
                        <SelectItem key={language} value={language}>
                          {t(`invite.languages.${language}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
            <Button type="submit" disabled={invite.isPending}>
              {t('invite.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
