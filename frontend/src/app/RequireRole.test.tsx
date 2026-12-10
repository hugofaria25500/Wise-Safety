import { screen, within } from '@testing-library/react';
import { renderApp, signIn, signInAsAdmin } from '@/test/render';

describe('RequireRole', () => {
  it('sends trainees away from the admin area and shows them no admin link', async () => {
    signIn();
    const { router } = renderApp('/admin/organizacoes');

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/formacao');
    });
    expect(await screen.findByRole('heading', { name: 'Overview', level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Administration' })).not.toBeInTheDocument();
  });

  it('lets admins into the admin area, with no link to the training area', async () => {
    signInAsAdmin();
    const { router } = renderApp('/admin');

    expect(
      await screen.findByRole('heading', { name: 'Administration', level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin');
    const sidebar = screen.getByRole('navigation', { name: 'Administration sections' });
    expect(
      within(sidebar)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Overview', 'Courses', 'Users', 'Organizations']);
  });

  it('sends admins away from the training area to the admin area', async () => {
    signInAsAdmin();
    const { router } = renderApp('/formacao/em-curso');

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/admin');
    });
    expect(
      await screen.findByRole('heading', { name: 'Administration', level: 1 }),
    ).toBeInTheDocument();
  });
});
