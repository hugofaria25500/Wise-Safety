import { ArrowRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useSiteLanguage } from '@/features/site/hooks/useSiteLanguage';

const FACTS = ['since', 'experience', 'countries'] as const;

/** Dark opening band: the page's h1, the two main actions and the key facts. */
export function HomeHero() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();

  return (
    <section className="relative overflow-hidden bg-inverse bg-grid text-inverse-foreground">
      <div className="pointer-events-none absolute inset-0 bg-glow" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 pt-36 pb-16 md:px-6 md:pt-44 lg:px-8">
        <p className="text-sm font-semibold tracking-wide text-inverse-primary uppercase">
          {t('home.hero.eyebrow')}
        </p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {t('home.hero.title')}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-inverse-muted-foreground">
          {t('home.hero.lead')}
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="xl">
            <Link to={`/${language}#contact`}>
              {t('home.hero.primaryCta')}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
          <Button asChild size="xl" variant="inverse-outline">
            <Link to={`/${language}#services`}>{t('home.hero.secondaryCta')}</Link>
          </Button>
        </div>

        <dl
          aria-label={t('home.facts.label')}
          className="mt-20 grid gap-8 border-t border-inverse-muted-foreground/20 pt-10 sm:grid-cols-3"
        >
          {FACTS.map((fact) => (
            <div key={fact} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-inverse-muted-foreground">
                {t(`home.facts.${fact}.label`)}
              </dt>
              <dd className="text-4xl font-semibold tracking-tight tabular-nums">
                {t(`home.facts.${fact}.value`)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
