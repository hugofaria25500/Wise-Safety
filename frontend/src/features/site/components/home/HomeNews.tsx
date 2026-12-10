import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { SiteEyebrow } from '../SiteEyebrow';

const STAGGER = ['', 'scroll-delay-1', 'scroll-delay-2', 'scroll-delay-3'] as const;

/**
 * Highlights from the news of the current wisesafety.pt. They become links to full articles with
 * the publications feature (docs/features/publications.md).
 */
export function HomeNews() {
  const { t } = useTranslation('site');

  return (
    <section id="news" className="mx-3 rounded-panel panel-gradient md:mx-4">
      <div className="mx-auto max-w-7xl animate-reveal px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <SiteEyebrow>{t('home.news.eyebrow')}</SiteEyebrow>
        <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
          {t('home.news.title')}
        </h2>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t('home.news.items', { returnObjects: true }).map((item, index) => (
            <li key={item.title} className={cn('scroll-pop', STAGGER[index % 4])}>
              <article className="flex h-full flex-col rounded-lg border bg-card p-6 shadow-sm transition duration-500 ease-out hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <p className="font-serif text-3xl text-primary tabular-nums">{item.year}</p>
                <h3 className="mt-6 font-serif text-xl tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{item.summary}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
