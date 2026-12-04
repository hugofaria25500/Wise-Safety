import { ArrowRightIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';

/** Entry point to the private training area. */
export function HomeAcademy() {
  const { t } = useTranslation('site');

  return (
    <section className="mx-auto max-w-7xl border-t px-4 py-24 md:px-6 md:py-32 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <SitePhoto
          photo="academy"
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-3/2 w-full rounded-lg lg:order-2"
        />
        <div>
          <SiteEyebrow>{t('home.academy.eyebrow')}</SiteEyebrow>
          <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
            {t('home.academy.title')}
          </h2>
          <p className="mt-4 text-lg text-pretty text-muted-foreground">{t('home.academy.lead')}</p>
          <Button asChild size="xl" className="mt-10">
            <Link to="/academia">
              {t('home.academy.cta')}
              <ArrowRightIcon aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
