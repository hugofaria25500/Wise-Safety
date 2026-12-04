import { useTranslation } from 'react-i18next';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

const PRINCIPLES = ['rigor', 'responsibility', 'proximity'] as const;

/** The values the company works by. */
export function HomePrinciples() {
  const { t } = useTranslation('site');

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <SitePhoto
          photo="principles"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-4/3 w-full rounded-lg"
        />
        <div>
          <SiteEyebrow>{t('home.principles.eyebrow')}</SiteEyebrow>
          <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
            {t('home.principles.title')}
          </h2>
          <ul className="mt-10 space-y-8">
            {PRINCIPLES.map((principle) => (
              <li key={principle} className="border-l-2 border-highlight pl-6">
                <h3 className="font-serif text-xl">{t(`home.principles.${principle}.title`)}</h3>
                <p className="mt-2 text-muted-foreground">
                  {t(`home.principles.${principle}.text`)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
