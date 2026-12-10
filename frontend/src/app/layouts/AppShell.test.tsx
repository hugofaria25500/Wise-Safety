import { screen, within } from '@testing-library/react';
import { DEMO_USER } from '@/test/msw/db';
import { renderWithProviders, signIn } from '@/test/render';
import { AppShell } from './AppShell';

function renderShell() {
  signIn();
  return renderWithProviders(
    <AppShell
      menuLabel="Menu"
      navigation={(closeMenu) => (
        <a href="#x" onClick={closeMenu}>
          Section
        </a>
      )}
    />,
  );
}

describe('AppShell', () => {
  it('shows the navigation and the signed-in person, with the small-screen menu closed', () => {
    renderShell();

    expect(screen.getByRole('link', { name: 'Section' })).toBeInTheDocument();
    expect(screen.getByText(DEMO_USER.displayName)).toBeInTheDocument();
    expect(screen.getByText(DEMO_USER.email)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('offers the language and the theme at the foot of the sidebar', () => {
    renderShell();

    const sidebar = screen.getByRole('complementary');
    expect(within(sidebar).getByRole('group', { name: 'Language' })).toBeInTheDocument();
    expect(within(sidebar).getByRole('group', { name: 'Theme' })).toBeInTheDocument();
  });

  it('opens the menu with the button and closes it when a link is chosen', async () => {
    const { user } = renderShell();

    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('link', { name: 'Section' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });
});
