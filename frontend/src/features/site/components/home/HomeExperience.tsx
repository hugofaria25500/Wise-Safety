import { useTranslation } from 'react-i18next';

/** Generic wording until WiseSafety approves naming clients (public-website spec §10). */
export function HomeExperience() {
  const { t } = useTranslation('site');

  return (
    <section id="experience" className="bg-muted">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:px-6 md:py-28 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            {t('home.experience.title')}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">{t('home.experience.lead')}</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {t('home.experience.items', { returnObjects: true }).map((item, index) => (
            <li key={item} className="rounded-xl border bg-card p-6">
              <span className="font-mono text-sm text-primary tabular-nums" aria-hidden>
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="mt-3 font-medium">{item}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
