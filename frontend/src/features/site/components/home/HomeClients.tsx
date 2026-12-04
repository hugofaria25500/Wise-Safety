import { PauseIcon, PlayIcon } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { REFERENCE_CLIENTS } from '@/features/site/clients';
import { cn } from '@/lib/utils';
import { SiteEyebrow } from '../SiteEyebrow';

// Until WiseSafety provides logos, each name is set in a different style so the wall reads like
// a row of logos. Purely visual: the names themselves are the content.
const NAME_STYLES = [
  'font-serif text-2xl italic',
  'font-sans text-lg font-semibold tracking-widest uppercase',
  'font-sans text-2xl font-semibold tracking-tight',
  'font-serif text-xl font-semibold uppercase',
  'font-sans text-xl font-light tracking-wide',
];

const half = Math.ceil(REFERENCE_CLIENTS.length / 2);
const ROWS = [REFERENCE_CLIENTS.slice(0, half), REFERENCE_CLIENTS.slice(half)];

/** Reference clients as a slowly moving wall of names (a static grid with reduced motion). */
export function HomeClients() {
  const { t } = useTranslation('site');
  const [isPaused, setIsPaused] = useState(false);

  return (
    <section id="clients" className="py-24 md:py-32">
      <div className="animate-reveal">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 md:px-6 lg:px-8">
          <div>
            <SiteEyebrow>{t('home.clients.eyebrow')}</SiteEyebrow>
            <h2 className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
              {t('home.clients.title')}
            </h2>
          </div>
          <Button
            variant="outline"
            size="icon-lg"
            className="rounded-full motion-reduce:hidden"
            aria-label={isPaused ? t('home.clients.play') : t('home.clients.pause')}
            onClick={() => {
              setIsPaused((paused) => !paused);
            }}
          >
            {isPaused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
          </Button>
        </div>

        {/* Reduced motion: every name, still. */}
        <ul className="mx-auto mt-12 hidden max-w-7xl flex-wrap justify-center gap-x-12 gap-y-6 px-4 motion-reduce:flex">
          {REFERENCE_CLIENTS.map((client, index) => (
            <li key={client} className={clientClass(index)}>
              {client}
            </li>
          ))}
        </ul>

        <div className="group mt-12 space-y-6 overflow-hidden motion-reduce:hidden">
          {ROWS.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className={cn(
                'flex w-max',
                rowIndex === 0 ? 'animate-marquee' : 'animate-marquee-reverse',
                'group-hover:motion-paused',
                isPaused && 'motion-paused',
              )}
            >
              {[0, 1].map((copy) => (
                <ul key={copy} className="flex shrink-0" aria-hidden={copy === 1 || undefined}>
                  {row.map((client) => (
                    <li
                      key={client}
                      className={cn(
                        'flex h-20 items-center px-10',
                        clientClass(REFERENCE_CLIENTS.indexOf(client)),
                      )}
                    >
                      {client}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function clientClass(index: number) {
  return cn(
    'whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground',
    NAME_STYLES[index % NAME_STYLES.length],
  );
}
