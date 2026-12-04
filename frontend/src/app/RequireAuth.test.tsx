import { screen } from '@testing-library/react';
import { refreshSession } from '@/api/http-client';
import { useAuthStore } from '@/stores/auth-store';
import { db } from '@/test/msw/db';
import { renderApp, signIn } from '@/test/render';

describe('route guards', () => {
  it('sends anonymous users to login, remembering where they wanted to go', async () => {
    const { router } = renderApp('/academia?q=site');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?redirect=%2Facademia%3Fq%3Dsite');
  });

  it('waits for the session to be restored from the refresh cookie', async () => {
    db.state.hasRefreshCookie = true;
    useAuthStore.setState({ status: 'unknown' }); // page just loaded

    renderApp('/academia');
    expect(await screen.findByRole('status')).toHaveTextContent('Loading…');
    await refreshSession(); // what the guard started on mount

    expect(
      await screen.findByRole('heading', { name: 'My courses', level: 1 }),
    ).toBeInTheDocument();
  });

  it('sends logged-in users away from the login page', async () => {
    signIn();

    renderApp('/login');

    expect(
      await screen.findByRole('heading', { name: 'My courses', level: 1 }),
    ).toBeInTheDocument();
  });

  it('shows a not-found page for unknown URLs', async () => {
    renderApp('/does-not-exist');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('logs out from the user menu', async () => {
    signIn();
    const { user } = renderApp('/academia');
    await screen.findByRole('heading', { name: 'My courses', level: 1 });

    await user.click(screen.getByRole('button', { name: 'Account menu' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Log out' }));

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });
});
