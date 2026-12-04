import { QuoteIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { SiteEyebrow } from '../SiteEyebrow';

type Testimonial = { quote: string; name: string; role: string; company: string };

/** Client testimonials, quoted from the current site: one featured, the others as excerpts. */
export function HomeTestimonials() {
  const { t } = useTranslation('site');
  const featured = t('home.testimonials.featured', { returnObjects: true });
  const others = t('home.testimonials.items', { returnObjects: true });

  return (
    <section id="testimonials" className="bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-24 md:px-6 md:py-32 lg:px-8">
        <SiteEyebrow>{t('home.testimonials.eyebrow')}</SiteEyebrow>
        <h2 className="mt-6 max-w-2xl font-serif text-3xl font-normal tracking-tight text-balance md:text-4xl">
          {t('home.testimonials.title')}
        </h2>

        <figure className="mt-14 max-w-4xl">
          <QuoteIcon className="size-8 text-highlight" aria-hidden />
          <blockquote className="mt-6 font-serif text-2xl text-pretty md:text-3xl">
            <p>{featured.quote}</p>
          </blockquote>
          <Attribution testimonial={featured} className="mt-6" />
        </figure>

        <ul className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {others.map((testimonial) => (
            <li key={testimonial.name}>
              <figure className="flex h-full flex-col justify-between gap-6 rounded-lg border bg-card p-8">
                <blockquote className="font-serif text-lg text-pretty">
                  <p>{testimonial.quote}</p>
                </blockquote>
                <Attribution testimonial={testimonial} />
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type AttributionProps = { testimonial: Testimonial; className?: string };

function Attribution({ testimonial, className }: AttributionProps) {
  return (
    <figcaption className={cn('text-sm', className)}>
      <span className="font-medium">{testimonial.name}</span>
      <span className="block text-muted-foreground">
        {`${testimonial.role} · ${testimonial.company}`}
      </span>
    </figcaption>
  );
}
