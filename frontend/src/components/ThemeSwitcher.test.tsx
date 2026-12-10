import { screen, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { useThemeStore } from '@/stores/theme-store';
import { ThemeSwitcher } from './ThemeSwitcher';

describe('ThemeSwitcher', () => {
  afterEach(() => {
    useThemeStore.setState({ theme: 'system' });
  });

  it('shows the current theme and switches to the one chosen', async () => {
    const { user } = renderWithProviders(<ThemeSwitcher />);
    const themes = screen.getByRole('group', { name: 'Theme' });
    expect(within(themes).getByRole('button', { name: 'System' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(within(themes).getByRole('button', { name: 'Dark' }));

    expect(within(themes).getByRole('button', { name: 'Dark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(themes).getByRole('button', { name: 'System' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(useThemeStore.getState().theme).toBe('dark');
  });
});
