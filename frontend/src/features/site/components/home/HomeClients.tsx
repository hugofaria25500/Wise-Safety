import { useTranslation } from 'react-i18next';
import { REFERENCE_CLIENTS } from '@/features/site/clients';
import { SiteEyebrow } from '../SiteEyebrow';

/** Reference clients by name (logos come when WiseSafety provides ones it may use). */
export function HomeClients() {
  const { t } = useTranslation('site');

  return (
    <section id="clients" className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
      <SiteEyebrow>{t('home.clients.eyebrow')}</SiteEyebrow>
      <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
        {t('home.clients.title')}
      </h2>
      <ul className="mt-12 grid grid-cols-2 gap-x-8 border-t sm:grid-cols-3 lg:grid-cols-4">
        {REFERENCE_CLIENTS.map((client) => (
          <li key={client} className="border-b py-5 font-serif text-lg text-muted-foreground">
            {client}
          </li>
        ))}
      </ul>
    </section>
  );
}
