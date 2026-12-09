import { useId } from 'react';
import { cn } from '@/lib/utils';

type DecorativeRingsProps = { className?: string };

/** Two thin rings in the logo's green-to-blue gradient that drift slowly as the page scrolls. Purely decorative. */
export function DecorativeRings({ className }: DecorativeRingsProps) {
  const gradient = useId();

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn(
        'pointer-events-none absolute -z-10 size-64 animate-parallax-slow fill-none stroke-2 opacity-30 md:size-96',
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
      <circle cx="100" cy="100" r="96" stroke={`url(#${gradient})`} />
      <circle cx="100" cy="100" r="68" stroke={`url(#${gradient})`} />
    </svg>
  );
}
