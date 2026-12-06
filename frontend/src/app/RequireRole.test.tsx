import { screen } from '@testing-library/react';
import { renderApp, signIn, signInAsAdmin } from '@/test/render';

describe('RequireRole', () => {
  it('sends trainees away from the admin area and shows them no admin link', async () => {
    signIn();
    const { router } = renderApp('/admin/organizacoes');

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/formacao');
    });
    expect(screen.queryByRole('link', { name: 'Administration' })).not.toBeInTheDocument();
  });

  it('lets admins into the admin area', async () => {
    signInAsAdmin();
    const { router } = renderApp('/admin');

    expect(
      await screen.findByRole('heading', { name: 'Administration', level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin');
    expect(screen.getByRole('link', { name: 'Trainee area' })).toBeInTheDocument();
  });

  it('gives admins a link to the admin area in the training sidebar', async () => {
    signInAsAdmin();
    renderApp('/formacao');

    expect(await screen.findByRole('link', { name: 'Administration' })).toBeInTheDocument();
  });
});
