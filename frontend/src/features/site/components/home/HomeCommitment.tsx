import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { SiteEyebrow } from '../SiteEyebrow';
import { CommitmentIllustration } from './CommitmentIllustration';

const PILLARS = ['development', 'drive', 'team'] as const;

/** Later start for each item in a row, so a group of cards appears one after the other. */
const STAGGER = ['', 'scroll-delay-1', 'scroll-delay-2', 'scroll-delay-3'] as const;

/** The company's commitment and values, from the current site. */
export function HomeCommitment() {
  const { t } = useTranslation('site');

  return (
    <section id="commitment" className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
      <div className="animate-reveal">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <CommitmentIllustration />
          <div>
            <SiteEyebrow>{t('home.commitment.eyebrow')}</SiteEyebrow>
            <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
              {t('home.commitment.title')}
            </h2>
            <ul className="mt-10 space-y-8">
              {PILLARS.map((pillar) => (
                <li key={pillar} className="relative pl-6">
                  <span
                    className="absolute inset-y-0 left-0 w-0.5 scroll-grow-y bg-highlight"
                    aria-hidden
                  />
                  <h3 className="font-serif text-xl">{t(`home.commitment.${pillar}.title`)}</h3>
                  <p className="mt-2 text-pretty text-muted-foreground">
                    {t(`home.commitment.${pillar}.text`)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 border-t pt-10">
          <h3 className="text-sm font-medium text-muted-foreground">
            {t('home.commitment.valuesLabel')}
          </h3>
          <ul className="mt-4 flex flex-wrap gap-3">
            {t('home.commitment.values', { returnObjects: true }).map((value, index) => (
              <li
                key={value}
                className={cn(
                  'scroll-pop rounded-full border px-4 py-2 text-sm',
                  STAGGER[index % 4],
                )}
              >
                {value}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
