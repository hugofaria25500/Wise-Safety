import type { MetaDescriptor } from 'react-router';
import { COMPANY } from './company';
import { OG_LOCALES, SITE_LANGUAGES, type SiteLanguage } from './site-language';

/**
 * Absolute origin of the public site, for canonical URLs, hreflang and social previews.
 * Set VITE_SITE_URL at build time in production (ADR 0009: the final domain is still open).
 */
const configuredSiteUrl = import.meta.env.VITE_SITE_URL;
// An empty value (the Docker build argument when not set) also means "use the default".
export const SITE_URL = (
  configuredSiteUrl === undefined || configuredSiteUrl === ''
    ? 'http://localhost:3000'
    : configuredSiteUrl
).replace(/\/$/, '');

const OG_IMAGE = `${SITE_URL}/brand/og-image.png`;

type PageMetaInput = {
  language: SiteLanguage;
  /** Path after the language prefix: '' for the home page, '/servicos' for others. */
  path: string;
  title: string;
  description: string;
};

/**
 * Everything a public page needs in <head> (ADR 0008): title, description, canonical URL,
 * hreflang alternates and the Open Graph / Twitter preview.
 */
export function pageMeta({ language, path, title, description }: PageMetaInput): MetaDescriptor[] {
  const url = (lang: SiteLanguage) => `${SITE_URL}/${lang}${path}`;
  return [
    { title },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url(language) },
    ...Object.entries(SITE_LANGUAGES).map(([lang, hrefLang]) => ({
      tagName: 'link',
      rel: 'alternate',
      hrefLang,
      href: url(lang as SiteLanguage),
    })),
    { tagName: 'link', rel: 'alternate', hrefLang: 'x-default', href: url('pt') },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: COMPANY.name },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url(language) },
    { property: 'og:image', content: OG_IMAGE },
    { property: 'og:locale', content: OG_LOCALES[language] },
    ...(Object.keys(OG_LOCALES) as SiteLanguage[])
      .filter((other) => other !== language)
      .map((other) => ({ property: 'og:locale:alternate', content: OG_LOCALES[other] })),
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
}

/** schema.org Organization, so search engines know the company's name, contacts and profiles. */
export function organizationJsonLd(): MetaDescriptor {
  return {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: COMPANY.name,
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.svg`,
      email: COMPANY.email,
      telephone: COMPANY.phones[0],
      address: {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.address.street,
        postalCode: COMPANY.address.postalCode,
        addressLocality: COMPANY.address.locality,
        addressCountry: COMPANY.address.country,
      },
      sameAs: Object.values(COMPANY.social),
    },
  };
}
