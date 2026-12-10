import { cn } from '@/lib/utils';

/*
 * The five small scenes of the hero montage, about the work of the company: getting people out,
 * watching over a space, detecting fire, checking a building and signing the way out. They sit on
 * a dark glass tile, so strokes and fills use the `inverse` tokens. Purely decorative.
 */

type SceneProps = { className?: string };

const SVG_CLASS = 'size-full fill-none stroke-inverse-foreground stroke-2';

/** People walking through a room to the exit. */
export function EvacuationScene({ className }: SceneProps) {
  const rows = [
    { y: 30, flow: 'animate-flow-up' },
    { y: 48, flow: 'animate-flow-up' },
    { y: 65, flow: 'animate-flow-mid' },
    { y: 82, flow: 'animate-flow-down' },
    { y: 100, flow: 'animate-flow-down' },
  ] as const;
  const delays = ['', 'anim-delay-2', 'anim-delay-4'] as const;

  return (
    <svg
      viewBox="0 0 320 130"
      className={cn(SVG_CLASS, className)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {/* The room, with a gap in the right wall for the door. */}
      <path
        d="M260 46V14a6 6 0 0 0-6-6H16a6 6 0 0 0-6 6v102a6 6 0 0 0 6 6h238a6 6 0 0 0 6-6V84"
        className="opacity-60"
      />
      {/* Tables the people walk around. */}
      <rect x="92" y="18" width="34" height="18" rx="4" className="opacity-30" />
      <rect x="92" y="94" width="34" height="18" rx="4" className="opacity-30" />
      <rect x="160" y="52" width="26" height="26" rx="4" className="opacity-30" />
      {/* The route to the door, with dashes marching towards it. */}
      <path
        d="M30 65H250"
        className="animate-march stroke-inverse-primary/50"
        strokeDasharray="8 20"
      />
      {/* The exit sign outside the door. */}
      <rect
        x="270"
        y="48"
        width="42"
        height="34"
        rx="6"
        className="animate-glow fill-inverse-primary/20 stroke-inverse-primary"
      />
      <path d="M280 65h20m-7-7l7 7-7 7" className="stroke-inverse-primary" />
      {rows.map(({ y, flow }) =>
        delays.map((delay) => (
          <circle
            key={`${y}-${delay}`}
            cx="30"
            cy={y}
            r="5"
            className={cn('fill-inverse-foreground stroke-none', flow, delay)}
          />
        )),
      )}
    </svg>
  );
}

/** A camera whose field of view sweeps over a space. */
export function CameraScene({ className }: SceneProps) {
  return (
    <svg
      viewBox="0 0 160 130"
      className={cn(SVG_CLASS, className)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <g transform="translate(80 40)">
        <path
          d="M0 0L-54 74h108z"
          className="animate-sweep fill-inverse-primary/15 stroke-inverse-primary/50"
        />
      </g>
      <path d="M80 8v12" className="opacity-60" />
      <rect x="54" y="20" width="52" height="20" rx="8" className="fill-inverse" />
      <circle cx="96" cy="30" r="4" className="animate-glow fill-inverse-primary stroke-none" />
      <path d="M14 114h132" className="opacity-40" />
      {/* The frame that locks onto a person. */}
      <path
        d="M102 90v-8h8M122 90v-8h-8M102 116v8h8M122 116v8h-8"
        className="animate-glow stroke-inverse-primary"
      />
      <circle cx="50" cy="98" r="5" />
      <path d="M50 106v8M43 110h14" />
      <circle cx="112" cy="98" r="5" />
      <path d="M112 106v8M105 110h14" />
    </svg>
  );
}

/** A smoke detector raising the alarm over a flame in a building. */
export function FireScene({ className }: SceneProps) {
  return (
    <svg
      viewBox="0 0 160 130"
      className={cn(SVG_CLASS, className)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M34 118V34l46-22 46 22v84z" className="opacity-60" />
      <path d="M14 118h132" className="opacity-40" />
      <circle cx="80" cy="38" r="6" className="fill-inverse-primary stroke-none" />
      <circle cx="80" cy="38" r="22" className="loop-ripple stroke-inverse-primary" />
      <circle cx="80" cy="38" r="22" className="loop-ripple stroke-inverse-primary loop-delay-3" />
      <rect x="52" y="66" width="22" height="22" rx="4" className="opacity-60" />
      <rect x="86" y="66" width="22" height="22" rx="4" className="opacity-60" />
      {/* The sprinkler answering the alarm. */}
      {[70, 80, 90].map((x, index) => (
        <path
          key={x}
          d={`M${x} 46v8`}
          className={cn(
            'animate-drop stroke-inverse-primary',
            ['', 'anim-delay-2', 'anim-delay-4'][index],
          )}
        />
      ))}
      <path
        d="M97 112c-9-2-12-8-9-15 2 3 5 4 6 3-1-5 1-9 5-13 0 5 4 7 6 11 3 6-1 13-8 14z"
        className="animate-flicker fill-inverse-primary/40 stroke-inverse-primary"
      />
    </svg>
  );
}

/** A checklist being ticked off while the progress bar fills. */
export function AuditScene({ className }: SceneProps) {
  return (
    <svg
      viewBox="0 0 160 130"
      className={cn(SVG_CLASS, className)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="34" y="10" width="92" height="110" rx="10" className="opacity-60" />
      {[34, 62, 90].map((y, index) => (
        <g key={y}>
          <rect x="48" y={y - 8} width="16" height="16" rx="4" className="opacity-60" />
          <path
            pathLength={1}
            d={`M52 ${y}l4 4 7-8`}
            className={cn(
              'loop-draw stroke-inverse-primary draw-path',
              ['', 'loop-delay-1', 'loop-delay-2'][index],
            )}
          />
          <path d={`M74 ${y}h38`} className="opacity-40" />
        </g>
      ))}
      <path d="M48 108h64" className="opacity-20" strokeWidth={5} />
      <path
        pathLength={1}
        d="M48 108h64"
        className="loop-draw stroke-inverse-primary draw-path loop-delay-3"
        strokeWidth={5}
      />
    </svg>
  );
}

/** An emergency exit sign that glows and points the way. */
export function ExitScene({ className }: SceneProps) {
  return (
    <svg
      viewBox="0 0 160 130"
      className={cn(SVG_CLASS, className)}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect
        x="20"
        y="32"
        width="120"
        height="66"
        rx="10"
        className="animate-glow fill-inverse-primary/25 stroke-inverse-primary opacity-60"
      />
      <rect x="20" y="32" width="120" height="66" rx="10" className="stroke-inverse-primary" />
      {/* A person on the move. */}
      <circle cx="52" cy="52" r="5" className="fill-inverse-foreground stroke-none" />
      <path d="M52 59l-5 13 8-3 5 10M52 59l9 6 8-2M50 74l-8 8" />
      <path d="M86 65h30m-9-9l9 9-9 9" className="animate-nudge-x stroke-inverse-primary" />
      {/* Arrows on the floor lighting the way, one after the other. */}
      {['', 'anim-delay-2', 'anim-delay-4'].map((delay, index) => (
        <path
          key={index}
          d={`M${42 + index * 28} 112l6 6-6 6`}
          className={cn('animate-glow stroke-inverse-primary', delay)}
        />
      ))}
    </svg>
  );
}
