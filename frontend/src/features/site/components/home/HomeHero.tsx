import { ArrowRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useSiteLanguage } from '@/features/site/hooks/useSiteLanguage';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

/** Full-screen opening photo with the page's h1 and the two main actions. */
export function HomeHero() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();

  return (
    <section className="relative isolate flex min-h-svh items-end overflow-hidden bg-inverse text-inverse-foreground">
      <SitePhoto
        photo="hero"
        sizes="100vw"
        isPriority
        className="absolute inset-0 -z-10 size-full"
      />
      {/* Darkens the photo most where the text sits, so it stays readable. */}
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/75 to-inverse/40"
        aria-hidden
      />
      <div className="mx-auto w-full max-w-7xl px-4 pt-36 pb-20 md:px-6 md:pb-28 lg:px-8">
        <SiteEyebrow tone="inverse">{t('home.hero.eyebrow')}</SiteEyebrow>
        <h1 className="mt-6 max-w-4xl font-serif text-4xl font-normal tracking-tight text-balance sm:text-5xl lg:text-6xl">
          {t('home.hero.title')}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-inverse-muted-foreground">
          {t('home.hero.lead')}
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="xl" variant="inverse">
            <Link to={`/${language}#contact`}>
              {t('home.hero.primaryCta')}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
          <Button asChild size="xl" variant="inverse-outline">
            <Link to={`/${language}#services`}>{t('home.hero.secondaryCta')}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
