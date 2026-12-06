import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { isApiError } from '@/api/api-error';
import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field';
import { applyServerErrors } from '@/lib/form-errors';
import { useAcceptInvitation } from '../hooks/useAuthActions';
import { type AcceptInvitationValues, acceptInvitationSchema } from '../schemas';

/** Opened from the invitation email: the person chooses a password, which activates the access. */
export function AcceptInvitationPage() {
  const { t } = useTranslation('auth');
  const { token = '' } = useParams();
  const accept = useAcceptInvitation();
  const form = useForm<AcceptInvitationValues>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });
  const { errors } = form.formState;

  // An expired, used or unknown link can't be fixed by retrying: say so and point to the way out.
  if (isApiError(accept.error) && accept.error.code === 'auth.tokenInvalidOrExpired') {
    return (
      <Card size="lg" className="shadow-sm">
        <CardHeader className="text-center">
          <CardTitle>
            <h1 className="text-2xl font-semibold tracking-tight">
              {t('invitation.expired.title')}
            </h1>
          </CardTitle>
          <CardDescription>{t('invitation.expired.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="lg" className="w-full">
            <Link to="/login">{t('invitation.expired.login')}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const onSubmit = form.handleSubmit(({ password }) => {
    accept.mutate(
      { data: { token, password } },
      {
        onError: (error) => {
          applyServerErrors(error, form.setError, {});
        },
      },
    );
  });

  return (
    <Card size="lg" className="shadow-sm">
      <CardHeader className="text-center">
        <CardTitle>
          <h1 className="text-2xl font-semibold tracking-tight">{t('invitation.title')}</h1>
        </CardTitle>
        <CardDescription>{t('invitation.description')}</CardDescription>
      </CardHeader>
      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <CardContent>
          <FieldGroup>
            <FormAlert code={errors.root?.server?.message} />
            <TextField
              label={t('fields.password')}
              type="password"
              autoComplete="new-password"
              description={t('fields.passwordHint')}
              error={errors.password}
              {...form.register('password')}
            />
            <TextField
              label={t('fields.confirmPassword')}
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword}
              {...form.register('confirmPassword')}
            />
          </FieldGroup>
          <Button type="submit" size="lg" className="mt-8 w-full" disabled={accept.isPending}>
            {t('invitation.submit')}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}

// Route module: the router loads the default export (see src/routes.ts).
export default AcceptInvitationPage;
