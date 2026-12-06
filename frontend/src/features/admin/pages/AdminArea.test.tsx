import { screen, waitFor, within } from '@testing-library/react';
import { adminUser, db } from '@/test/msw/db';
import { renderApp, signInAsAdmin } from '@/test/render';

async function openUsers(route = '/admin/utilizadores') {
  signInAsAdmin();
  const view = renderApp(route);
  await screen.findByRole('heading', { name: 'Users', level: 1 });
  return view;
}

describe('admin overview', () => {
  it('shows the headline numbers and the invitations still waiting', async () => {
    db.state.adminUsers = [
      adminUser({ displayName: 'Ana', status: 'ACTIVE' }),
      adminUser({
        displayName: 'Bruno',
        email: 'bruno@example.com',
        status: 'INVITED',
        inviteExpiresAt: '2026-12-09T10:00:00Z',
      }),
    ];
    signInAsAdmin();
    renderApp('/admin');

    expect(await screen.findByRole('heading', { name: 'Administration', level: 1 })).toBeVisible();
    const sidebar = screen.getByRole('navigation', { name: 'Administration sections' });
    expect(within(sidebar).getByRole('link', { name: 'Users' })).toHaveAttribute(
      'href',
      '/admin/utilizadores',
    );
    const pending = (
      await screen.findByRole('heading', { name: 'Pending invitations', level: 2 })
    ).closest<HTMLElement>('[data-slot="card"]')!;
    expect(await within(pending).findByText('Bruno')).toBeVisible();
    expect(within(pending).queryByText('Ana')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Active accounts').previousElementSibling).toHaveTextContent('1');
    });
  });
});

describe('admin users', () => {
  it('lists the accounts with their status and when an invitation expires', async () => {
    db.state.adminUsers = [
      adminUser({ displayName: 'Ana Exemplo', email: 'ana@example.com' }),
      adminUser({
        displayName: 'Bruno Teste',
        email: 'bruno@example.com',
        status: 'INVITED',
        inviteExpiresAt: '2026-12-09T10:00:00Z',
      }),
    ];
    await openUsers();

    const bruno = (await screen.findByText('bruno@example.com')).closest('tr')!;
    expect(within(bruno).getByText('Invited')).toBeVisible();
    expect(within(bruno).getByText(/Expires/)).toBeVisible();
    expect(
      within(screen.getByText('ana@example.com').closest('tr')!).getByText('Active'),
    ).toBeVisible();
  });

  it('filters by search text and by status', async () => {
    db.state.adminUsers = [
      adminUser({ displayName: 'Ana Exemplo', email: 'ana@example.com' }),
      adminUser({ displayName: 'Bruno Teste', email: 'bruno@example.com', status: 'INVITED' }),
    ];
    const { user } = await openUsers();
    await screen.findByText('ana@example.com');

    await user.type(screen.getByRole('searchbox', { name: 'Search users' }), 'bruno');
    await waitFor(() => {
      expect(screen.queryByText('ana@example.com')).not.toBeInTheDocument();
    });
    expect(screen.getByText('bruno@example.com')).toBeVisible();

    await user.clear(screen.getByRole('searchbox', { name: 'Search users' }));
    await user.click(screen.getByRole('combobox', { name: 'Filter by status' }));
    await user.click(await screen.findByRole('option', { name: 'Invited' }));
    expect(await screen.findByText('bruno@example.com')).toBeVisible();
    await waitFor(() => {
      expect(screen.queryByText('ana@example.com')).not.toBeInTheDocument();
    });
  });

  it('invites someone and shows them as invited', async () => {
    const { user } = await openUsers();

    await user.click(screen.getByRole('button', { name: 'Invite user' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'Carla Modelo');
    await user.type(within(dialog).getByLabelText('Email'), 'carla@example.com');
    await user.click(within(dialog).getByRole('button', { name: 'Send invitation' }));

    expect(await screen.findByText('Invitation sent to carla@example.com.')).toBeVisible();
    const row = (await screen.findByText('carla@example.com')).closest('tr')!;
    expect(within(row).getByText('Invited')).toBeVisible();
    expect(db.state.invitationTokens.size).toBe(1);
  });

  it('shows the field errors and the duplicate-email conflict in the invite form', async () => {
    db.state.adminUsers = [adminUser({ email: 'taken@example.com' })];
    const { user } = await openUsers();

    await user.click(screen.getByRole('button', { name: 'Invite user' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Send invitation' }));
    expect(await within(dialog).findByText('Enter the name.')).toBeVisible();
    expect(within(dialog).getByText('Enter the email.')).toBeVisible();

    await user.type(within(dialog).getByLabelText('Name'), 'Someone');
    await user.type(within(dialog).getByLabelText('Email'), 'taken@example.com');
    await user.click(within(dialog).getByRole('button', { name: 'Send invitation' }));
    expect(
      await within(dialog).findByText('An account with this email already exists.'),
    ).toBeVisible();
  });

  it('resends an invitation', async () => {
    db.state.adminUsers = [adminUser({ displayName: 'Bruno Teste', status: 'INVITED' })];
    const { user } = await openUsers();

    await user.click(
      await screen.findByRole('button', { name: 'Resend the invitation to Bruno Teste' }),
    );

    expect(await screen.findByText(/New invitation sent to/)).toBeVisible();
  });

  it('deactivates an account after confirming, and reactivates it', async () => {
    db.state.adminUsers = [
      adminUser({
        displayName: 'Ana Exemplo',
        email: 'ana@example.com',
        lastLoginAt: '2026-12-02T10:00:00Z',
      }),
    ];
    const { user } = await openUsers();

    await user.click(await screen.findByRole('button', { name: 'Deactivate Ana Exemplo' }));
    const confirm = await screen.findByRole('alertdialog');
    await user.click(within(confirm).getByRole('button', { name: 'Deactivate' }));
    const row = (await screen.findByText('ana@example.com')).closest('tr')!;
    expect(await within(row).findByText('Disabled')).toBeVisible();

    await user.click(within(row).getByRole('button', { name: 'Reactivate Ana Exemplo' }));
    expect(await within(row).findByText('Active')).toBeVisible();
  });

  it('keeps trainees out of the admin users page', async () => {
    const { signIn } = await import('@/test/render');
    signIn();
    const { router } = renderApp('/admin/utilizadores');

    await screen.findByRole('heading', { name: 'My courses', level: 1 });
    expect(router.state.location.pathname).toBe('/formacao');
  });
});
