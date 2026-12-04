import { useTranslation } from 'react-i18next';
import { SiteEyebrow } from '../SiteEyebrow';

/**
 * Highlights from the news of the current wisesafety.pt. They become links to full articles with
 * the publications feature (docs/features/publications.md).
 */
export function HomeNews() {
  const { t } = useTranslation('site');

  return (
    <section id="news" className="bg-linear-to-b from-background via-muted to-background">
      <div className="mx-auto max-w-7xl animate-reveal px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <SiteEyebrow>{t('home.news.eyebrow')}</SiteEyebrow>
        <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
          {t('home.news.title')}
        </h2>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t('home.news.items', { returnObjects: true }).map((item) => (
            <li key={item.title}>
              <article className="flex h-full flex-col rounded-lg border bg-card p-6 shadow-sm">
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
