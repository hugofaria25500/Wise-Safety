import type { Language } from '@/i18n/resources';

/** Public site URLs start with a short language code (/pt, /en); i18n uses full codes. */
export const SITE_LANGUAGES = { pt: 'pt-PT', en: 'en' } as const satisfies Record<string, Language>;

export type SiteLanguage = keyof typeof SITE_LANGUAGES;

/** Open Graph locales (language_TERRITORY). English is British: the company is in Europe. */
export const OG_LOCALES: Record<SiteLanguage, string> = { pt: 'pt_PT', en: 'en_GB' };

export const DEFAULT_SITE_LANGUAGE: SiteLanguage = 'pt';

export function isSiteLanguage(value: string | undefined): value is SiteLanguage {
  return value === 'pt' || value === 'en';
}

/** i18n language ("pt-PT", "en-US"...) → URL prefix. Anything not English is Portuguese. */
export function toSiteLanguage(language: string | undefined): SiteLanguage {
  return language?.startsWith('en') ? 'en' : DEFAULT_SITE_LANGUAGE;
}

/** The same page in another language: /pt/servicos → /en/servicos. */
export function switchLanguagePath(pathname: string, target: SiteLanguage): string {
  const [, , ...rest] = pathname.split('/');
  return ['', target, ...rest].join('/').replace(/\/$/, '');
}
