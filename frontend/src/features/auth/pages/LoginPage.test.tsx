import { screen } from '@testing-library/react';
import { DEMO_ADMIN, DEMO_PASSWORD, DEMO_USER } from '@/test/msw/db';
import { renderApp } from '@/test/render';

async function goToLogin(route = '/login') {
  const view = renderApp(route);
  await screen.findByRole('heading', { name: 'Welcome back' });
  return view;
}

describe('LoginPage', () => {
  it('links back to the website and offers no self-registration', async () => {
    await goToLogin();

    expect(screen.getByRole('link', { name: 'Back to the website' })).toHaveAttribute(
      'href',
      '/en',
    );
    // Training is invite-only: the login page doesn't offer to create an account.
    expect(screen.queryByRole('link', { name: 'Create account' })).not.toBeInTheDocument();
  });

  it('offers the language and the theme', async () => {
    await goToLogin();

    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Theme' })).toBeInTheDocument();
  });

  it('shows field errors when submitted empty', async () => {
    const { user } = await goToLogin();

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows one generic message for wrong credentials', async () => {
    const { user } = await goToLogin();

    await user.type(screen.getByLabelText('Email'), DEMO_USER.email);
    await user.type(screen.getByLabelText('Password'), 'WrongPassword!');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.');
  });

  it('logs in and goes to the page the user wanted', async () => {
    const { user, router } = await goToLogin('/login?redirect=%2Fformacao%3Fq%3Dsite');

    await user.type(screen.getByLabelText('Email'), DEMO_USER.email);
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Overview', level: 1 })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?q=site');
  });

  it('takes an admin straight to the admin area', async () => {
    const { user, router } = await goToLogin();

    await user.type(screen.getByLabelText('Email'), DEMO_ADMIN.email);
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(
      await screen.findByRole('heading', { name: 'Administration', level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin');
  });

  it('ignores redirects to other sites', async () => {
    const { user, router } = await goToLogin('/login?redirect=https%3A%2F%2Fevil.example');

    await user.type(screen.getByLabelText('Email'), DEMO_USER.email);
    await user.type(screen.getByLabelText('Password'), DEMO_PASSWORD);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await screen.findByRole('heading', { name: 'Overview', level: 1 });
    expect(router.state.location.pathname).toBe('/formacao');
  });
});
