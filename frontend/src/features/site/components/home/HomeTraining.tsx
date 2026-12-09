import { ArrowRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

/** Entry point to the private training area, on a dark panel so it stands apart. The top margin separates it from the news panel above. */
export function HomeTraining() {
  const { t } = useTranslation('site');

  return (
    <section className="mx-3 mt-3 rounded-panel bg-inverse text-inverse-foreground md:mx-4 md:mt-4">
      <div className="mx-auto grid max-w-7xl animate-reveal items-center gap-12 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div className="aspect-3/2 w-full overflow-hidden rounded-lg lg:order-2">
          <SitePhoto
            photo="training"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="size-full scale-110 animate-parallax"
          />
        </div>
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
    </section>
  );
}
