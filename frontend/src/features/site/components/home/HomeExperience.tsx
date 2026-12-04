import { useTranslation } from 'react-i18next';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

/** Generic wording until WiseSafety approves naming clients (public-website spec §10). */
export function HomeExperience() {
  const { t } = useTranslation('site');

  return (
    <section
      id="experience"
      className="relative isolate overflow-hidden bg-inverse text-inverse-foreground"
    >
      <SitePhoto
        photo="events"
        sizes="100vw"
        isDecorative
        className="absolute inset-0 -z-10 size-full"
      />
      <div className="absolute inset-0 -z-10 bg-inverse/90" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div>
          <SiteEyebrow tone="inverse">{t('home.experience.eyebrow')}</SiteEyebrow>
          <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
            {t('home.experience.title')}
          </h2>
          <p className="mt-4 text-lg text-pretty text-inverse-muted-foreground">
            {t('home.experience.lead')}
          </p>
        </div>
        <ul className="grid content-center gap-x-10 sm:grid-cols-2">
          {t('home.experience.items', { returnObjects: true }).map((item) => (
            <li
              key={item}
              className="border-t border-inverse-foreground/20 py-5 font-serif text-xl"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
