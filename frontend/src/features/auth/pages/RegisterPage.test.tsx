import { screen } from '@testing-library/react';
import { DEMO_USER } from '@/test/msw/db';
import { renderApp } from '@/test/render';

async function fillForm(
  user: ReturnType<typeof renderApp>['user'],
  { email = 'new@example.com', confirm = 'Password123!' } = {},
) {
  await user.type(screen.getByLabelText('Name'), 'Ana');
  await user.type(screen.getByLabelText('Email'), email);
  await user.type(screen.getByLabelText('Password'), 'Password123!');
  await user.type(screen.getByLabelText('Confirm password'), confirm);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterPage', () => {
  it('checks that both passwords match', async () => {
    const { user } = renderApp('/register');
    await screen.findByRole('heading', { name: 'Create your account' });

    await fillForm(user, { confirm: 'Different123!' });

    expect(await screen.findByText("Passwords don't match.")).toBeInTheDocument();
  });

  it('shows the server error on the email field when it is already used', async () => {
    const { user } = renderApp('/register');
    await screen.findByRole('heading', { name: 'Create your account' });

    await fillForm(user, { email: DEMO_USER.email });

    expect(
      await screen.findByText('An account with this email already exists.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('creates the account and opens the app', async () => {
    const { user } = renderApp('/register');
    await screen.findByRole('heading', { name: 'Create your account' });

    await fillForm(user);

    expect(
      await screen.findByRole('heading', { name: 'My courses', level: 1 }),
    ).toBeInTheDocument();
  });
});
