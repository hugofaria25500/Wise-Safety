import { useId } from 'react';
import { useMotionStore } from '@/stores/motion-store';
import { cn } from '@/lib/utils';

type DecorativeRingsProps = {
  className?: string;
  /** Drift against the scroll. Off where the rings are placed with `translate` (the property parallax uses). */
  isParallax?: boolean;
};

/**
 * Concentric rings in the logo's green-to-blue gradient: a dotted ring and a pair of arcs turn
 * slowly in opposite directions, each carrying a small dot. Purely decorative; the pause buttons of
 * the public site stop it, and it stands still with reduced motion.
 */
export function DecorativeRings({ className, isParallax = true }: DecorativeRingsProps) {
  const gradient = useId();
  const isPaused = useMotionStore((state) => state.isPaused);
  const stroke = `url(#${gradient})`;

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn(
        'pointer-events-none absolute -z-10 size-64 fill-none stroke-2 opacity-50 md:size-96',
        isParallax && 'animate-parallax-slow',
        isPaused && '**:motion-paused',
        className,
      )}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="stop-logo-green" />
          <stop offset="1" className="stop-logo-blue" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="96" stroke={stroke} />
      <circle cx="100" cy="100" r="30" stroke={stroke} className="opacity-40" />
      <g className="animate-orbit">
        <circle
          cx="100"
          cy="100"
          r="74"
          stroke={stroke}
          strokeLinecap="round"
          strokeDasharray="0.1 7"
          strokeWidth={3}
        />
        <circle cx="100" cy="26" r="3.5" className="fill-logo-green stroke-none" />
      </g>
      <g className="animate-orbit-reverse">
        <path d="M100 48a52 52 0 0 1 45 26" stroke={stroke} strokeLinecap="round" strokeWidth={3} />
        <path
          d="M100 152a52 52 0 0 1-45-26"
          stroke={stroke}
          strokeLinecap="round"
          strokeWidth={3}
        />
        <circle cx="145" cy="74" r="3" className="fill-logo-blue stroke-none" />
      </g>
    </svg>
  );
}
