import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import { FormAlert } from '@/components/FormAlert';
import { TextField } from '@/components/TextField';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field';
import { applyServerErrors } from '@/lib/form-errors';
import { useRegister } from '../hooks/useAuthActions';
import { type RegisterValues, registerSchema } from '../schemas';

export function RegisterPage() {
  const { t } = useTranslation('auth');
  const [searchParams] = useSearchParams();
  const register = useRegister();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', confirmPassword: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(({ displayName, email, password }) => {
    register.mutate(
      { data: { displayName, email, password } },
      {
        onError: (error) => {
          applyServerErrors(error, form.setError, { 'user.emailAlreadyUsed': 'email' });
        },
      },
    );
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold tracking-tight">{t('register.title')}</h1>
        </CardTitle>
        <CardDescription>{t('register.description')}</CardDescription>
      </CardHeader>
      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <CardContent>
          <FieldGroup>
            <FormAlert code={errors.root?.server?.message} />
            <TextField
              label={t('fields.displayName')}
              autoComplete="name"
              error={errors.displayName}
              {...form.register('displayName')}
            />
            <TextField
              label={t('fields.email')}
              type="email"
              autoComplete="email"
              error={errors.email}
              {...form.register('email')}
            />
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
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={register.isPending}>
            {t('register.submit')}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t('register.hasAccount')}{' '}
            <Link
              to={{ pathname: '/login', search: searchParams.toString() }}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {t('register.loginLink')}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

// Route module: the router loads the default export (see src/routes.ts).
export default RegisterPage;
