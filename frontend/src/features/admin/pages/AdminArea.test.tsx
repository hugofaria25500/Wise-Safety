import { screen, within } from '@testing-library/react';
import { renderApp, signInAsAdmin } from '@/test/render';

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
    expect(screen.getByRole('heading', { name: 'Recent activity', level: 2 })).toBeVisible();
    expect(screen.getByRole('note')).toHaveTextContent('sample data');
  });

  it('lists the latest sign-ins first', async () => {
    signInAsAdmin();
    renderApp('/admin');

    const recent = (
      await screen.findByRole('heading', { name: 'Recent activity' })
    ).closest<HTMLElement>('[data-slot="card"]')!;
    const names = within(recent).getAllByText(
      /Admin WiseSafety|Formando Demo|Ana Exemplo|Bruno Teste|Filipe Demonstracao/,
    );
    expect(names.map((n) => n.textContent)).toEqual([
      'Admin WiseSafety',
      'Formando Demo',
      'Ana Exemplo',
      'Filipe Demonstracao',
    ]);
  });

  it('filters the users by search and by status', async () => {
    signInAsAdmin();
    const { user } = renderApp('/admin/utilizadores');
    await screen.findByRole('heading', { name: 'Users', level: 1 });

    await user.type(
      screen.getByRole('searchbox', { name: 'Search users' }),
      'universidade-exemplo',
    );
    expect(screen.getByText('Carla Modelo')).toBeVisible();
    expect(screen.queryByText('Ana Exemplo')).not.toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Filter by status' }));
    await user.click(await screen.findByRole('option', { name: 'Active' }));
    expect(await screen.findByRole('heading', { name: 'No users found' })).toBeVisible();
  });
});
