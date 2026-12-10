import { ArrowRightIcon, ChevronDownIcon, PauseIcon, PlayIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useSiteLanguage } from '@/features/site/hooks/useSiteLanguage';
import { useMotionStore } from '@/stores/motion-store';
import { SiteEyebrow } from '../SiteEyebrow';
import { SitePhoto } from '../SitePhoto';
import { HeroFloatingIcons } from './HeroFloatingIcons';

/** Full-screen opening photo with safety icons rising over it, the page's h1 and the two main actions. */
export function HomeHero() {
  const { t } = useTranslation('site');
  const language = useSiteLanguage();
  const isPaused = useMotionStore((state) => state.isPaused);
  const toggleMotion = useMotionStore((state) => state.toggle);

  return (
    <section className="relative isolate flex min-h-svh items-end overflow-hidden bg-inverse text-inverse-foreground">
      <SitePhoto
        photo="hero"
        sizes="100vw"
        isPriority
        className="absolute inset-0 -z-10 size-full"
      />
      {/* Tints the photo steel blue and darkens it most where the text sits, so it stays readable. */}
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/75 to-inverse/60"
        aria-hidden
      />
      <HeroFloatingIcons />
      <div className="mx-auto w-full max-w-7xl px-4 pt-36 pb-20 md:px-6 md:pb-28 lg:px-8">
        <SiteEyebrow tone="inverse">{t('home.hero.eyebrow')}</SiteEyebrow>
        <h1 className="mt-6 max-w-4xl animate-hero-in font-serif text-4xl font-normal tracking-tight text-balance hero-delay-1 sm:text-5xl lg:text-6xl">
          {t('home.hero.title')}
        </h1>
        <p className="mt-6 max-w-2xl animate-hero-in text-lg text-pretty text-inverse-muted-foreground hero-delay-2">
          {t('home.hero.lead')}
        </p>
        <div className="mt-10 flex animate-hero-in flex-col gap-3 hero-delay-3 sm:flex-row">
          <Button asChild size="xl" variant="inverse" className="group">
            <Link to={`/${language}#contact`}>
              {t('home.hero.primaryCta')}
              <ArrowRightIcon
                className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden
              />
            </Link>
          </Button>
          <Button asChild size="xl" variant="inverse-outline">
            <Link to={`/${language}#services`}>{t('home.hero.secondaryCta')}</Link>
          </Button>
        </div>
      </div>
      <Button
        variant="inverse-outline"
        size="icon"
        className="absolute right-6 bottom-6 rounded-full motion-reduce:hidden md:right-22 lg:right-24"
        aria-label={isPaused ? t('home.scene.play') : t('home.scene.pause')}
        onClick={toggleMotion}
      >
        {isPaused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
      </Button>
      <Link
        to={`/${language}#about`}
        aria-label={t('home.hero.scroll')}
        className="absolute right-6 bottom-6 hidden size-11 animate-nudge items-center justify-center rounded-full border border-inverse-foreground/30 text-inverse-foreground transition-colors hover:bg-inverse-foreground/10 focus-visible:ring-2 focus-visible:ring-inverse-ring focus-visible:outline-none md:flex lg:right-8"
      >
        <ChevronDownIcon className="size-5" aria-hidden />
      </Link>
    </section>
  );
}
