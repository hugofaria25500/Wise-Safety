import { ArrowRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

/** Entry point to the private training area, on a dark band so it stands apart from the company sections. */
export function HomeTraining() {
  const { t } = useTranslation('site');

  return (
    <section className="text-inverse-foreground">
      {/* Fades the page into the dark band and back, instead of a hard edge. */}
      <div className="h-32 bg-linear-to-b from-background to-inverse" aria-hidden />
      <div className="bg-inverse">
        <div className="mx-auto grid max-w-7xl animate-reveal items-center gap-12 px-4 py-12 md:px-6 md:py-16 lg:grid-cols-2 lg:gap-20 lg:px-8">
          <SitePhoto
            photo="training"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="aspect-3/2 w-full rounded-lg lg:order-2"
          />
          <div>
            <SiteEyebrow tone="inverse">{t('home.training.eyebrow')}</SiteEyebrow>
            <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
              {t('home.training.title')}
            </h2>
            <p className="mt-4 text-lg text-pretty text-inverse-muted-foreground">
              {t('home.training.lead')}
            </p>
            <Button asChild size="xl" variant="inverse" className="mt-10">
              <Link to="/formacao">
                {t('home.training.cta')}
                <ArrowRightIcon aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <div className="h-32 bg-linear-to-b from-inverse to-background" aria-hidden />
    </section>
  );
}
