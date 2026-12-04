import { screen } from '@testing-library/react';
import { renderApp, signIn, signInAsAdmin } from '@/test/render';

describe('RequireRole', () => {
  it('sends trainees away from the admin area', async () => {
    signIn();
    const { router } = renderApp('/admin/organizacoes');

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/academia');
    });
    expect(screen.queryByRole('link', { name: 'Administration' })).not.toBeInTheDocument();
  });

  it('lets admins in and shows the admin link', async () => {
    signInAsAdmin();
    const { router } = renderApp('/admin');

    expect(
      await screen.findByRole('heading', { name: 'Organizations', level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin/organizacoes');
    expect(screen.getByRole('link', { name: 'Administration' })).toBeInTheDocument();
  });
});
