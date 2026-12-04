import i18n from '@/i18n';

// Regression: with a Portuguese browser the UI showed raw keys ("login.title") instead of text,
// because the language config treated "pt-PT" as unsupported. Other tests run in English, so
// this checks the real language resolution for the browser languages users actually have.
describe('i18n language resolution', () => {
  const loginTitle = () => i18n.t('auth:login.title');

  it.each(['pt-PT', 'pt', 'pt-BR'])('shows Portuguese for a %s browser', async (language) => {
    await i18n.changeLanguage(language);

    expect(loginTitle()).toBe('Bem-vindo de volta');
  });

  it.each(['en', 'en-US', 'en-GB'])('shows English for a %s browser', async (language) => {
    await i18n.changeLanguage(language);

    expect(loginTitle()).toBe('Welcome back');
  });

  it('falls back to Portuguese for an unsupported language', async () => {
    await i18n.changeLanguage('de-DE');

    expect(loginTitle()).toBe('Bem-vindo de volta');
  });
});
