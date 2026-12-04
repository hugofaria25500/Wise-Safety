import { isSiteLanguage, switchLanguagePath, toSiteLanguage } from './site-language';

describe('site language', () => {
  it.each([
    ['/pt', 'en', '/en'],
    ['/pt/servicos/eventos', 'en', '/en/servicos/eventos'],
    ['/en/', 'pt', '/pt'],
  ] as const)('switches %s to %s → %s', (path, target, expected) => {
    expect(switchLanguagePath(path, target)).toBe(expected);
  });

  it.each([
    ['en', 'en'],
    ['en-US', 'en'],
    ['pt-PT', 'pt'],
    ['es', 'pt'],
    [undefined, 'pt'],
  ] as const)('maps the i18n language %s to the URL prefix %s', (language, expected) => {
    expect(toSiteLanguage(language)).toBe(expected);
  });

  it('accepts only the site languages', () => {
    expect(isSiteLanguage('pt')).toBe(true);
    expect(isSiteLanguage('en')).toBe(true);
    expect(isSiteLanguage('es')).toBe(false);
    expect(isSiteLanguage(undefined)).toBe(false);
  });
});
