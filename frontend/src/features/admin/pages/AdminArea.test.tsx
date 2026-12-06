import { screen, within } from '@testing-library/react';
import { renderApp, signIn, signInAsAdmin } from '@/test/render';

describe('admin area', () => {
  it('shows the overview with the headline numbers and links to every section', async () => {
    signInAsAdmin();
    renderApp('/admin');

    expect(await screen.findByRole('heading', { name: 'Administration', level: 1 })).toBeVisible();
    const sidebar = screen.getByRole('navigation', { name: 'Administration sections' });
    expect(within(sidebar).getByRole('link', { name: 'Users' })).toHaveAttribute(
      'href',
      '/admin/utilizadores',
    );
    expect(within(sidebar).getByRole('link', { name: 'Organizations' })).toBeVisible();
    expect(screen.getByText('Active accounts')).toBeVisible();
  });

  it('keeps trainees out', async () => {
    signIn();
    const { router } = renderApp('/admin/utilizadores');

    await screen.findByRole('heading', { name: 'My courses', level: 1 });
    expect(router.state.location.pathname).toBe('/formacao');
  });

  it('filters the users by search and by status', async () => {
    signInAsAdmin();
    const { user } = renderApp('/admin/utilizadores');
    await screen.findByRole('heading', { name: 'Users', level: 1 });

    await user.type(screen.getByRole('searchbox', { name: 'Search users' }), 'nova.example');
    expect(screen.getByText('Inês Carvalho')).toBeVisible();
    expect(screen.queryByText('Marta Sousa')).not.toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Filter by status' }));
    await user.click(await screen.findByRole('option', { name: 'Active' }));
    expect(await screen.findByRole('heading', { name: 'No users found' })).toBeVisible();
  });
});
