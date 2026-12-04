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
import { useLogin } from '../hooks/useAuthActions';
import { type LoginValues, loginSchema } from '../schemas';

export function LoginPage() {
  const { t } = useTranslation('auth');
  const [searchParams] = useSearchParams();
  const login = useLogin();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(
      { data: values },
      {
        onError: (error) => {
          applyServerErrors(error, form.setError);
        },
      },
    );
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h1 className="text-xl font-semibold tracking-tight">{t('login.title')}</h1>
        </CardTitle>
        <CardDescription>{t('login.description')}</CardDescription>
      </CardHeader>
      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        <CardContent>
          <FieldGroup>
            <FormAlert code={errors.root?.server?.message} />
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
              autoComplete="current-password"
              error={errors.password}
              {...form.register('password')}
            />
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-6 flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={login.isPending}>
            {t('login.submit')}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t('login.noAccount')}{' '}
            <Link
              to={{ pathname: '/register', search: searchParams.toString() }}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              {t('login.registerLink')}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

// Route module: the router loads the default export (see src/routes.ts).
export default LoginPage;
