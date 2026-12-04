import { CheckIcon, ExternalLinkIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { COMPANY } from '@/features/site/company';
import { SiteEyebrow } from '../SiteEyebrow';

/** Teaser of ProSafe, the company's safety software (its own site holds the details). */
export function HomeProSafe() {
  const { t } = useTranslation('site');

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
      <div className="grid gap-10 rounded-lg border bg-card p-8 shadow-sm md:p-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SiteEyebrow>{t('home.prosafe.eyebrow')}</SiteEyebrow>
          <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight md:text-4xl">
            {t('home.prosafe.title')}
          </h2>
          <p className="mt-4 text-lg text-pretty text-muted-foreground">{t('home.prosafe.lead')}</p>
          <Button asChild size="xl" variant="outline" className="mt-8">
            <a href={COMPANY.prosafeUrl} target="_blank" rel="noopener noreferrer">
              {t('home.prosafe.cta')}
              <span className="sr-only">{` ${t('home.prosafe.newTab')}`}</span>
              <ExternalLinkIcon aria-hidden />
            </a>
          </Button>
        </div>
        <ul className="divide-y self-center border-y">
          {t('home.prosafe.features', { returnObjects: true }).map((feature) => (
            <li key={feature} className="flex gap-3 py-4">
              <CheckIcon className="mt-1 size-4 shrink-0 text-highlight" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
