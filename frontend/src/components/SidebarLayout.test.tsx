import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { SidebarLayout } from './SidebarLayout';

function renderLayout() {
  render(
    <MemoryRouter>
      <Routes>
        <Route
          element={
            <SidebarLayout
              menuLabel="Menu"
              navigation={(closeMenu) => (
                <a href="#x" onClick={closeMenu}>
                  Section
                </a>
              )}
            />
          }
        >
          <Route index element={<p>Page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

describe('SidebarLayout', () => {
  it('shows the page and starts with the small-screen menu closed', () => {
    renderLayout();

    expect(screen.getByText('Page')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the menu with the button and closes it when a link is chosen', async () => {
    const user = renderLayout();

    await user.click(screen.getByRole('button', { name: 'Menu' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('link', { name: 'Section' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });
});
