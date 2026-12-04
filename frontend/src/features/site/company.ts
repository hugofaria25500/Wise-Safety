/**
 * Public company details, shown in the footer and in structured data for search engines.
 * Source: the current wisesafety.pt (2026-12-04). Change them here only.
 */
export const COMPANY = {
  name: 'WiseSafety',
  email: 'info@wisesafety.pt',
  phones: ['+351 926 894 703', '+351 219 290 199'],
  address: {
    street: 'Rua de S. Pedro, n.º 10',
    postalCode: '2705-157',
    locality: 'Sintra',
    country: 'PT',
  },
  /** Directions to the head office. */
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rua+de+S.+Pedro+10,+2705-157+Sintra',
  /** Official complaints book: every business serving consumers in Portugal must link to it. */
  complaintsBookUrl: 'https://www.livroreclamacoes.pt/Inicio/',
  social: {
    linkedin: 'https://www.linkedin.com/company/wisesafety/',
    instagram: 'https://www.instagram.com/wisesafetyevents/',
  },
} as const;

/** The address as display lines: street, then postal code and locality. */
export function addressLines(): [string, string] {
  const { street, postalCode, locality } = COMPANY.address;
  return [street, `${postalCode} ${locality}`];
}

/** "+351 926 894 703" → "tel:+351926894703". */
export function phoneHref(phone: string): string {
  return `tel:${phone.replaceAll(' ', '')}`;
}
