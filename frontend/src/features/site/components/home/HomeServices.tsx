import { CheckIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useSiteLanguage } from '@/features/site/hooks/useSiteLanguage';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

const AREAS = ['events', 'buildings'] as const;

/** The two service areas, each with a photo and its main services. */
export function HomeServices() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();

  return (
    <section id="services" className="bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <div className="max-w-2xl">
          <SiteEyebrow>{t('home.services.eyebrow')}</SiteEyebrow>
          <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
            {t('home.services.title')}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">{t('home.services.lead')}</p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {AREAS.map((area) => (
            <article key={area} className="overflow-hidden rounded-lg border bg-card shadow-sm">
              <SitePhoto
                photo={area}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-3/2 w-full"
              />
              <div className="p-8">
                <h3 className="font-serif text-2xl tracking-tight">
                  {t(`home.services.${area}.title`)}
                </h3>
                <p className="mt-3 text-muted-foreground">
                  {t(`home.services.${area}.description`)}
                </p>
                <ul className="mt-6 divide-y border-t">
                  {t(`home.services.${area}.items`, { returnObjects: true }).map((item) => (
                    <li key={item} className="flex gap-3 py-3 text-sm">
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12">
          <Button asChild size="xl">
            <Link to={`/${language}#contact`}>{t('home.services.cta')}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
