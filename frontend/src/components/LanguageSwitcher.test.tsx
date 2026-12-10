import { screen, within } from '@testing-library/react';
import i18n from '@/i18n';
import { renderWithProviders } from '@/test/render';
import { LanguageSwitcher } from './LanguageSwitcher';

describe('LanguageSwitcher', () => {
  it('shows the current language and switches the app to the one chosen', async () => {
    const { user } = renderWithProviders(<LanguageSwitcher />);
    const languages = screen.getByRole('group', { name: 'Language' });
    expect(within(languages).getByRole('button', { name: 'EN' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(within(languages).getByRole('button', { name: 'PT' }));

    expect(i18n.resolvedLanguage).toBe('pt-PT');
    const portuguese = screen.getByRole('group', { name: 'Idioma' });
    expect(within(portuguese).getByRole('button', { name: 'PT' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
