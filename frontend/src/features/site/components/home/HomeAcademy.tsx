import { ArrowRightIcon, GraduationCapIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

/** Entry point to the private training area. */
export function HomeAcademy() {
  const { t } = useTranslation('site');

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-28 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-inverse bg-grid px-6 py-12 text-inverse-foreground md:px-12 md:py-16">
        <div className="pointer-events-none absolute inset-0 bg-glow" aria-hidden />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-inverse-primary uppercase">
              <GraduationCapIcon className="size-5" aria-hidden />
              {t('home.academy.eyebrow')}
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance md:text-4xl">
              {t('home.academy.title')}
            </h2>
            <p className="mt-4 text-lg text-inverse-muted-foreground">{t('home.academy.lead')}</p>
          </div>
          <Button asChild size="xl" className="self-start md:self-auto">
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
