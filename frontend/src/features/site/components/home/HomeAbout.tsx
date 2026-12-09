import { useTranslation } from 'react-i18next';
import { CountUp } from '../CountUp';
import { DecorativeRings } from '../DecorativeRings';
import { SiteEyebrow } from '../SiteEyebrow';

const FACTS = ['experience', 'clients', 'countries'] as const;

/** The company's presentation, in the words of the current site, and the key facts. */
export function HomeAbout() {
  const { t } = useTranslation('site');

  return (
    <div className="relative isolate overflow-hidden">
      <DecorativeRings className="-top-40 -right-44" />
      <section id="about" className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <div className="animate-reveal">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SiteEyebrow>{t('home.about.eyebrow')}</SiteEyebrow>
              <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
                {t('home.about.title')}
              </h2>
            </div>
            <div className="space-y-6 text-lg text-pretty text-muted-foreground lg:col-span-6 lg:col-start-7">
              {t('home.about.paragraphs', { returnObjects: true }).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <h3 className="sr-only">{t('home.facts.label')}</h3>
          <dl className="mt-16 grid border-y sm:grid-cols-3">
            {FACTS.map((fact) => (
              <div
                key={fact}
                className="flex flex-col-reverse gap-2 border-t py-8 first:border-t-0 sm:border-t-0 sm:border-l sm:px-8 sm:first:border-l-0 sm:first:pl-0"
              >
                <dt className="text-sm text-muted-foreground">{t(`home.facts.${fact}.label`)}</dt>
                <dd className="font-serif text-5xl text-primary tabular-nums">
                  <CountUp value={t(`home.facts.${fact}.value`)} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
