import { Building2Icon, CalendarRangeIcon, CircleCheckIcon, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useSiteLanguage } from '@/features/site/hooks/useSiteLanguage';

const AREAS: { key: 'events' | 'buildings'; Icon: LucideIcon }[] = [
  { key: 'events', Icon: CalendarRangeIcon },
  { key: 'buildings', Icon: Building2Icon },
];

export function HomeServices() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();

  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-28 lg:px-8">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          {t('home.services.title')}
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">{t('home.services.lead')}</p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {AREAS.map(({ key, Icon }) => (
          <article key={key} className="rounded-xl border bg-card p-8 shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-6" aria-hidden />
            </span>
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">
              {t(`home.services.${key}.title`)}
            </h3>
            <p className="mt-2 text-muted-foreground">{t(`home.services.${key}.description`)}</p>
            <ul className="mt-6 space-y-3">
              {t(`home.services.${key}.items`, { returnObjects: true }).map((item) => (
                <li key={item} className="flex gap-3 text-sm">
                  <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-10">
        <Button asChild size="xl" variant="outline">
          <Link to={`/${language}#contact`}>{t('home.services.cta')}</Link>
        </Button>
      </div>
    </section>
  );
}
