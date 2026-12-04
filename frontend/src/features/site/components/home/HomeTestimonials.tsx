import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, QuoteIcon } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useCarousel } from '@/features/site/hooks/useCarousel';
import { cn } from '@/lib/utils';
import { SiteEyebrow } from '../SiteEyebrow';

const SLIDE_MS = 8000;

/** Client testimonials, quoted from the current site, one at a time in a carousel. */
export function HomeTestimonials() {
  const { t } = useTranslation('site');
  const testimonials = t('home.testimonials.items', { returnObjects: true });
  const titleId = useId();
  const carousel = useCarousel(testimonials.length, { intervalMs: SLIDE_MS });
  const current = testimonials[carousel.index] ?? testimonials[0];
  const position = t('home.testimonials.position', {
    current: carousel.index + 1,
    total: testimonials.length,
  });

  return (
    <section id="testimonials" className="bg-linear-to-b from-background via-muted to-background">
      <div className="mx-auto grid max-w-7xl animate-reveal gap-12 px-4 py-24 md:px-6 md:py-32 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <SiteEyebrow>{t('home.testimonials.eyebrow')}</SiteEyebrow>
          <h2
            id={titleId}
            className="mt-6 font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl"
          >
            {t('home.testimonials.title')}
          </h2>
        </div>

        <div
          className="lg:col-span-8"
          aria-roledescription={t('home.testimonials.carousel')}
          aria-labelledby={titleId}
          role="region"
          {...carousel.holdHandlers}
        >
          <div aria-live={carousel.isMoving ? 'off' : 'polite'}>
            {current && (
              <figure
                key={carousel.index}
                role="group"
                aria-roledescription={t('home.testimonials.slide')}
                aria-label={position}
                className="relative rounded-lg border bg-card p-8 shadow-sm motion-safe:animate-in motion-safe:duration-1000 motion-safe:ease-out motion-safe:fade-in md:p-12"
              >
                <QuoteIcon className="size-10 text-highlight" aria-hidden />
                <blockquote className="mt-6 font-serif text-2xl text-pretty md:text-3xl">
                  <p>{current.quote}</p>
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span
                    className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-medium text-primary"
                    aria-hidden
                  >
                    {initials(current.name)}
                  </span>
                  <span className="text-sm">
                    <span className="block font-medium">{current.name}</span>
                    <span className="block text-muted-foreground">
                      {`${current.role} · ${current.company}`}
                    </span>
                  </span>
                </figcaption>
              </figure>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon-lg"
                className="rounded-full"
                aria-label={t('home.testimonials.previous')}
                onClick={carousel.previous}
              >
                <ChevronLeftIcon aria-hidden />
              </Button>
              <Button
                variant="outline"
                size="icon-lg"
                className="rounded-full"
                aria-label={t('home.testimonials.next')}
                onClick={carousel.next}
              >
                <ChevronRightIcon aria-hidden />
              </Button>
              {carousel.canPlay && (
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="rounded-full"
                  aria-label={
                    carousel.isPlaying ? t('home.testimonials.pause') : t('home.testimonials.play')
                  }
                  onClick={carousel.togglePlaying}
                >
                  {carousel.isPlaying ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
                </Button>
              )}
            </div>
            <ul className="flex items-center gap-1">
              {testimonials.map((testimonial, slide) => (
                <li key={testimonial.name}>
                  <button
                    type="button"
                    aria-label={t('home.testimonials.goTo', { number: slide + 1 })}
                    aria-current={slide === carousel.index}
                    onClick={() => {
                      carousel.goTo(slide);
                    }}
                    className="flex size-6 items-center justify-center rounded-full"
                  >
                    <span
                      className={cn(
                        'block h-2 rounded-full transition-all duration-500 ease-out',
                        slide === carousel.index ? 'w-6 bg-primary' : 'w-2 bg-primary/25',
                      )}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** "T. Bouças" → "TB". */
function initials(name: string): string {
  return name
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
