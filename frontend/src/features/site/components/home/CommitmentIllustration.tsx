import { cn } from '@/lib/utils';

/** A path that draws itself as it scrolls into view. */
function Draw({ d, className, delay }: { d: string; className?: string; delay?: 1 | 2 | 3 }) {
  const stagger = { 1: 'scroll-delay-1', 2: 'scroll-delay-2', 3: 'scroll-delay-3' } as const;
  return (
    <path
      d={d}
      pathLength={1}
      className={cn('scroll-draw draw-path', delay && stagger[delay], className)}
    />
  );
}

/** The three pillars as small circles around a shield: development, drive and team. Decorative. */
export function CommitmentIllustration() {
  return (
    <div className="aspect-4/3 w-full overflow-clip rounded-lg border bg-muted scroll-scene">
      <svg
        viewBox="0 0 400 300"
        className="size-full fill-none stroke-primary stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {/* Outer orbit and the ripple that spreads from the shield. */}
        <Draw d="M318 150a118 118 0 1 0-236 0 118 118 0 1 0 236 0" className="opacity-30" />
        <circle cx="200" cy="150" r="64" className="scroll-ripple stroke-highlight" />

        {/* Links from the shield to each pillar. */}
        <Draw d="M170 126L98 92" className="stroke-highlight" delay={1} />
        <Draw d="M230 126L302 92" className="stroke-highlight" delay={2} />
        <Draw d="M200 204v22" className="stroke-highlight" delay={3} />

        {/* The shield. */}
        <path
          d="M200 100l36 13v28c0 24-15 40-36 47-21-7-36-23-36-47v-28z"
          className="fill-primary/10"
        />
        <Draw d="M200 100l36 13v28c0 24-15 40-36 47-21-7-36-23-36-47v-28z" />
        <Draw d="M184 146l11 11 21-23" className="stroke-highlight" delay={1} />

        {/* Development: rising bars. */}
        <circle cx="70" cy="76" r="30" className="scroll-pop fill-card" />
        <circle cx="70" cy="76" r="30" className="scroll-pop" />
        <Draw d="M58 90v-10M70 90v-20M82 90v-30" className="stroke-3" delay={1} />

        {/* Drive: a target. */}
        <circle cx="330" cy="76" r="30" className="scroll-pop fill-card scroll-delay-1" />
        <circle cx="330" cy="76" r="30" className="scroll-pop scroll-delay-1" />
        <circle cx="330" cy="76" r="13" className="scroll-pop scroll-delay-2" />
        <circle
          cx="330"
          cy="76"
          r="4"
          className="scroll-pop fill-highlight stroke-highlight scroll-delay-3"
        />

        {/* Team: three people. */}
        <circle cx="200" cy="250" r="30" className="scroll-pop fill-card scroll-delay-2" />
        <circle cx="200" cy="250" r="30" className="scroll-pop scroll-delay-2" />
        <circle cx="200" cy="242" r="6" className="scroll-pop scroll-delay-3" />
        <path d="M188 266a12 10 0 0 1 24 0" className="scroll-pop scroll-delay-3" />
        <circle cx="187" cy="247" r="4" className="scroll-pop scroll-delay-3" />
        <circle cx="213" cy="247" r="4" className="scroll-pop scroll-delay-3" />

        {/* Small dots that appear around the scene. */}
        <circle cx="46" cy="170" r="5" className="scroll-pop fill-highlight stroke-none" />
        <circle
          cx="356"
          cy="190"
          r="6"
          className="scroll-pop fill-primary stroke-none scroll-delay-1"
        />
        <circle
          cx="120"
          cy="262"
          r="4"
          className="scroll-pop fill-primary stroke-none scroll-delay-2"
        />
        <circle
          cx="290"
          cy="40"
          r="4"
          className="scroll-pop fill-highlight stroke-none scroll-delay-3"
        />
      </svg>
    </div>
  );
}
