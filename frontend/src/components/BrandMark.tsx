import { useId } from 'react';
import { cn } from '@/lib/utils';

type BrandMarkProps = {
  className?: string;
};

/**
 * The WiseSafety logo symbol, redrawn as SVG from the logo: a white disc with a green-to-blue
 * ring and the letters "WS" (black W, lime S). Its colours are fixed, so it reads the same on
 * light pages and on the dark bands. Decorative: the brand name always sits next to it.
 */
export function BrandMark({ className }: BrandMarkProps) {
  // The gradient needs a page-unique id: the mark appears in the header and the footer.
  const gradientId = `logo-ring-${useId().replace(/[^\w-]/g, '')}`;

  return (
    <svg viewBox="0 0 40 40" className={cn('shrink-0', className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.2" className="stop-logo-green" />
          <stop offset="0.85" className="stop-logo-blue" />
        </linearGradient>
      </defs>
      <circle
        cx="20"
        cy="20"
        r="17.75"
        className="fill-logo-paper"
        stroke={`url(#${gradientId})`}
        strokeWidth="4.5"
      />
      <text
        x="20"
        y="20.5"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="16"
        letterSpacing="-0.5"
        className="font-sans"
      >
        <tspan className="fill-logo-ink">W</tspan>
        <tspan className="fill-logo-lime">S</tspan>
      </text>
    </svg>
  );
}
