import type { MetaDescriptor } from 'react-router';
import { organizationJsonLd, pageMeta } from './seo';

function find(meta: MetaDescriptor[], predicate: (item: Record<string, unknown>) => boolean) {
  return meta.filter((item) => predicate(item as Record<string, unknown>));
}

describe('pageMeta', () => {
  const meta = pageMeta({
    language: 'en',
    path: '/services',
    title: 'Services | WiseSafety',
    description: 'What we do',
  });

  it('sets the title, description and canonical URL of the page in its language', () => {
    expect(meta).toContainEqual({ title: 'Services | WiseSafety' });
    expect(meta).toContainEqual({ name: 'description', content: 'What we do' });
    expect(meta).toContainEqual({
      tagName: 'link',
      rel: 'canonical',
      href: 'http://localhost:3000/en/services',
    });
  });

  it('links every language version, with Portuguese as the default', () => {
    const alternates = find(meta, (item) => item.rel === 'alternate').map((item) => [
      (item as { hrefLang: string }).hrefLang,
      (item as { href: string }).href,
    ]);

    expect(alternates).toEqual([
      ['pt-PT', 'http://localhost:3000/pt/services'],
      ['en', 'http://localhost:3000/en/services'],
      ['x-default', 'http://localhost:3000/pt/services'],
    ]);
  });

  it('describes the link preview for social networks', () => {
    expect(meta).toContainEqual({ property: 'og:title', content: 'Services | WiseSafety' });
    expect(meta).toContainEqual({ property: 'og:locale', content: 'en_GB' });
    expect(meta).toContainEqual({ property: 'og:locale:alternate', content: 'pt_PT' });
    expect(meta).toContainEqual({
      property: 'og:image',
      content: 'http://localhost:3000/brand/og-image.png',
    });
  });
});

describe('organizationJsonLd', () => {
  it('describes the company for search engines', () => {
    const { 'script:ld+json': data } = organizationJsonLd() as { 'script:ld+json': object };

    expect(data).toMatchObject({
      '@type': 'Organization',
      name: 'WiseSafety',
      email: 'info@wisesafety.pt',
      sameAs: [
        'https://www.linkedin.com/company/wisesafety/',
        'https://www.instagram.com/wisesafetyevents/',
      ],
    });
  });
});
