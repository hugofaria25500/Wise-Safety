import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useMotionStore } from '@/stores/motion-store';
import { AuditScene, CameraScene, EvacuationScene, ExitScene, FireScene } from './hero-scenes';

type TileProps = {
  caption: string;
  className?: string;
  /** Delay class of the entrance, so the tiles appear one after the other. */
  delay: string;
  children: ReactNode;
};

/** A dark glass tile with a scene and a small caption. */
function Tile({ caption, className, delay, children }: TileProps) {
  return (
    <figure
      className={cn(
        'relative animate-hero-in overflow-clip rounded-lg border border-inverse-foreground/15 bg-inverse-foreground/5 shadow-lg backdrop-blur-sm',
        delay,
        className,
      )}
    >
      <div className="size-full p-4 pb-9">{children}</div>
      <figcaption className="absolute bottom-3 left-4 text-xs font-medium tracking-wide text-inverse-muted-foreground uppercase">
        {caption}
      </figcaption>
    </figure>
  );
}

type HeroMontageProps = { className?: string };

/**
 * A collage of five small animated scenes about event and building safety, on the right of the
 * hero (large screens only). Decorative: it repeats what the services say, so screen readers skip it.
 */
export function HeroMontage({ className }: HeroMontageProps) {
  const { t } = useTranslation('site');
  const isPaused = useMotionStore((state) => state.isPaused);

  return (
    <div
      className={cn('hidden grid-cols-2 gap-3 lg:grid', isPaused && '**:motion-paused', className)}
      aria-hidden
    >
      <Tile
        caption={t('home.hero.montage.evacuation')}
        delay="hero-delay-1"
        className="col-span-2 h-44"
      >
        <EvacuationScene />
      </Tile>
      <Tile caption={t('home.hero.montage.cctv')} delay="hero-delay-2" className="h-44">
        <CameraScene />
      </Tile>
      <Tile caption={t('home.hero.montage.fire')} delay="hero-delay-3" className="h-44">
        <FireScene />
      </Tile>
      <Tile caption={t('home.hero.montage.audit')} delay="hero-delay-3" className="h-44">
        <AuditScene />
      </Tile>
      <Tile caption={t('home.hero.montage.exit')} delay="hero-delay-3" className="h-44">
        <ExitScene />
      </Tile>
    </div>
  );
}
