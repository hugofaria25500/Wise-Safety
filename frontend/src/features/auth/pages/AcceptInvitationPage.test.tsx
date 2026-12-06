import { screen } from '@testing-library/react';
import { adminUser, db } from '@/test/msw/db';
import { renderApp } from '@/test/render';

function invite(overrides = {}) {
  const user = adminUser({
    status: 'INVITED',
    inviteExpiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    ...overrides,
  });
  db.state.adminUsers = [user];
  db.state.invitationTokens.set('good-token', user.id);
  return user;
}

describe('AcceptInvitationPage', () => {
  it('lets the invited person choose a password and lands in the training area', async () => {
    invite();
    const { user, router } = renderApp('/convite/good-token');
    await screen.findByRole('heading', { name: 'Activate your access', level: 1 });

    await user.type(screen.getByLabelText('Password'), 'BrandNewPass1!');
    await user.type(screen.getByLabelText('Confirm password'), 'BrandNewPass1!');
    await user.click(screen.getByRole('button', { name: 'Activate access' }));

    expect(
      await screen.findByRole('heading', { name: 'My courses', level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/formacao');
    expect(db.state.adminUsers[0]?.status).toBe('ACTIVE');
  });

  it('checks the password before sending it', async () => {
    invite();
    const { user } = renderApp('/convite/good-token');
    await screen.findByRole('heading', { name: 'Activate your access', level: 1 });

    await user.type(screen.getByLabelText('Password'), 'short');
    await user.type(screen.getByLabelText('Confirm password'), 'different');
    await user.click(screen.getByRole('button', { name: 'Activate access' }));

    expect(await screen.findByText('Use between 8 and 128 characters.')).toBeVisible();
    expect(screen.getByText("Passwords don't match.")).toBeVisible();
  });

  it('explains that an expired link no longer works', async () => {
    invite({ inviteExpiresAt: new Date(Date.now() - 1000).toISOString() });
    const { user } = renderApp('/convite/good-token');
    await screen.findByRole('heading', { name: 'Activate your access', level: 1 });

    await user.type(screen.getByLabelText('Password'), 'BrandNewPass1!');
    await user.type(screen.getByLabelText('Confirm password'), 'BrandNewPass1!');
    await user.click(screen.getByRole('button', { name: 'Activate access' }));

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works', level: 1 }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Go to log in' })).toHaveAttribute('href', '/login');
  });

  it('gives an unknown link the same answer', async () => {
    const { user } = renderApp('/convite/not-a-token');
    await screen.findByRole('heading', { name: 'Activate your access', level: 1 });

    await user.type(screen.getByLabelText('Password'), 'BrandNewPass1!');
    await user.type(screen.getByLabelText('Confirm password'), 'BrandNewPass1!');
    await user.click(screen.getByRole('button', { name: 'Activate access' }));

    expect(
      await screen.findByRole('heading', { name: 'This link no longer works', level: 1 }),
    ).toBeVisible();
  });
});
