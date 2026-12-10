import { useId } from 'react';
import { cn } from '@/lib/utils';
import { useMotionStore } from '@/stores/motion-store';
import { DecorativeRings } from '../DecorativeRings';

/**
 * The hero's background, drawn instead of photographed: a deep blue gradient, a faint grid that
 * fades towards the edges, two cool lights that drift slowly, a band of light that sweeps by now
 * and then, and large rings that turn behind the montage. It loops while the page is open (the
 * pause buttons stop it) and stands still with reduced motion. Goes inside a `relative` hero.
 */
export function HeroBackdrop() {
  const grid = useId();
  const isPaused = useMotionStore((state) => state.isPaused);

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden',
        isPaused && '**:motion-paused',
      )}
      aria-hidden
    >
      <div className="absolute inset-0 bg-linear-to-br from-inverse via-inverse to-logo-blue/30" />
      <svg className="absolute inset-0 size-full stroke-inverse-foreground/10">
        <defs>
          <pattern id={grid} width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M64 0H0V64" fill="none" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${grid})`} />
      </svg>
      <div className="absolute -top-40 -left-32 size-96 animate-glaze-a rounded-full bg-logo-blue/30 blur-3xl md:size-160" />
      <div className="absolute -right-40 -bottom-40 size-96 animate-glaze-b rounded-full bg-logo-blue/25 blur-3xl md:size-160" />
      <div className="absolute top-8 right-1/4 size-64 animate-glaze-c rounded-full bg-logo-green/15 blur-3xl md:size-96" />
      <div className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 animate-glaze-sheen bg-linear-to-r from-transparent via-inverse-foreground/5 to-transparent" />
      <DecorativeRings
        isParallax={false}
        className="inset-y-0 -right-40 my-auto size-160 opacity-80 lg:right-0 lg:size-208"
      />
      {/* Fades the grid and the rings out towards the edges. */}
      <div className="absolute inset-0 bg-radial from-transparent via-transparent to-inverse/70" />
    </div>
  );
}
