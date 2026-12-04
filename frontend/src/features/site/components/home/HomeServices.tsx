import {
  BadgeCheckIcon,
  ClipboardListIcon,
  FlameIcon,
  FolderCheckIcon,
  MapIcon,
  MegaphoneIcon,
  RefreshCwIcon,
  SearchCheckIcon,
  UsersIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useSiteLanguage } from '@/features/site/hooks/useSiteLanguage';
import { SiteEyebrow } from '../SiteEyebrow';

/** The company's nine services, in the order of the current site. */
const SERVICES = [
  { key: 'internalPlans', Icon: ClipboardListIcon },
  { key: 'selfProtection', Icon: RefreshCwIcon },
  { key: 'fireProjects', Icon: FlameIcon },
  { key: 'eventPlans', Icon: UsersIcon },
  { key: 'audits', Icon: SearchCheckIcon },
  { key: 'training', Icon: MegaphoneIcon },
  { key: 'anpcInspection', Icon: BadgeCheckIcon },
  { key: 'safetyRecords', Icon: FolderCheckIcon },
  { key: 'civilProtection', Icon: MapIcon },
] as const;

/** The services grid, with a call to request a proposal. */
export function HomeServices() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();

  return (
    <section id="services" className="bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SiteEyebrow>{t('home.services.eyebrow')}</SiteEyebrow>
            <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
              {t('home.services.title')}
            </h2>
          </div>
          <p className="text-lg text-pretty text-muted-foreground lg:col-span-5 lg:col-start-8 lg:self-end">
            {t('home.services.lead')}
          </p>
        </div>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ key, Icon }) => (
            <li
              key={key}
              className="group relative animate-reveal overflow-hidden rounded-lg border bg-card p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-highlight/40 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {/* The logo gradient slides in along the top edge on hover. */}
              <span
                className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-linear-to-r from-logo-green to-logo-blue transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
                aria-hidden
              />
              <span className="flex size-12 items-center justify-center rounded-lg bg-highlight/10 text-highlight transition-colors duration-300 group-hover:bg-highlight group-hover:text-background">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-6 font-serif text-xl tracking-tight">
                {t(`home.services.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm text-pretty text-muted-foreground">
                {t(`home.services.${key}.description`)}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <Button asChild size="xl">
            <Link to={`/${language}#contact`}>{t('home.services.cta')}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
