import { cn } from '@/lib/utils';

type HeroGlazeProps = { isPaused: boolean };

/**
 * A soft glaze over the hero photo: two cool lights drift slowly across it and a narrow band of
 * light sweeps by now and then. It loops for as long as the page is open (the hero's pause button
 * stops it) and stands still with reduced motion. Goes inside a `relative` hero, over the photo
 * and behind the text.
 */
export function HeroGlaze({ isPaused }: HeroGlazeProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        isPaused && '**:motion-paused',
      )}
      aria-hidden
    >
      {/* Two cool lights that wander slowly; soft-light keeps the photo's detail instead of washing it out. */}
      <div className="absolute -top-40 -left-32 size-96 animate-glaze-a rounded-full bg-logo-blue/50 mix-blend-soft-light blur-3xl md:size-160" />
      <div className="absolute -right-40 -bottom-40 size-96 animate-glaze-b rounded-full bg-logo-blue/40 mix-blend-soft-light blur-3xl md:size-160" />
      {/* A small hint of the logo green, high up on the right. */}
      <div className="absolute top-8 right-1/4 size-64 animate-glaze-c rounded-full bg-logo-green/20 mix-blend-soft-light blur-3xl md:size-96" />
      {/* A narrow band of light that crosses the photo now and then. */}
      <div className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 animate-glaze-sheen bg-linear-to-r from-transparent via-inverse-foreground/10 to-transparent mix-blend-overlay" />
    </div>
  );
}
