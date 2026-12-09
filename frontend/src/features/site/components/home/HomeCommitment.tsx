import { useTranslation } from 'react-i18next';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

const PILLARS = ['development', 'drive', 'team'] as const;

/** The company's commitment and values, from the current site. */
export function HomeCommitment() {
  const { t } = useTranslation('site');

  return (
    <section id="commitment" className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
      <div className="animate-reveal">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="aspect-4/3 w-full overflow-hidden rounded-lg">
            <SitePhoto
              photo="principles"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="size-full scale-110 animate-parallax"
            />
          </div>
          <div>
            <SiteEyebrow>{t('home.commitment.eyebrow')}</SiteEyebrow>
            <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
              {t('home.commitment.title')}
            </h2>
            <ul className="mt-10 space-y-8">
              {PILLARS.map((pillar) => (
                <li key={pillar} className="border-l-2 border-highlight pl-6">
                  <h3 className="font-serif text-xl">{t(`home.commitment.${pillar}.title`)}</h3>
                  <p className="mt-2 text-pretty text-muted-foreground">
                    {t(`home.commitment.${pillar}.text`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t pt-10">
          <h3 className="text-sm font-medium text-muted-foreground">
            {t('home.commitment.valuesLabel')}
          </h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {t('home.commitment.values', { returnObjects: true }).map((value) => (
              <li key={value} className="rounded-full border px-4 py-2 text-sm">
                {value}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
