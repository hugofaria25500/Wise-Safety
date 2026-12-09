/** A video lesson with a progress bar that fills as it scrolls into view, and a completed badge. Decorative. */
export function TrainingIllustration() {
  return (
    <div className="aspect-3/2 w-full overflow-clip rounded-lg border border-inverse-foreground/15 bg-inverse-foreground/5 scroll-scene lg:order-2">
      <svg
        viewBox="0 0 480 320"
        className="size-full fill-none stroke-inverse-foreground stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {/* The screen. */}
        <rect
          x="60"
          y="40"
          width="360"
          height="200"
          rx="16"
          className="fill-inverse-foreground/5 stroke-none"
        />
        <path
          pathLength={1}
          d="M76 40h328a16 16 0 0 1 16 16v168a16 16 0 0 1-16 16H76a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16z"
          className="scroll-draw opacity-60 draw-path"
        />
        <path
          pathLength={1}
          d="M240 240v32M184 276h112"
          className="scroll-draw opacity-60 draw-path scroll-delay-1"
        />

        {/* Window dots. */}
        <circle
          cx="84"
          cy="62"
          r="4"
          className="scroll-pop fill-inverse-foreground stroke-none opacity-50"
        />
        <circle
          cx="100"
          cy="62"
          r="4"
          className="scroll-pop fill-inverse-foreground stroke-none opacity-50 scroll-delay-1"
        />
        <circle
          cx="116"
          cy="62"
          r="4"
          className="scroll-pop fill-inverse-foreground stroke-none opacity-50 scroll-delay-2"
        />

        {/* Play button with a ripple. */}
        <circle cx="240" cy="136" r="44" className="scroll-ripple stroke-inverse-primary" />
        <circle cx="240" cy="136" r="32" className="scroll-pop fill-inverse-primary stroke-none" />
        <path
          d="M231 120l26 16-26 16z"
          className="scroll-pop fill-inverse stroke-inverse scroll-delay-1"
        />

        {/* Progress bar: the track and the part already watched. */}
        <path d="M92 208h296" className="stroke-inverse-foreground opacity-20" strokeWidth={6} />
        <path
          pathLength={1}
          d="M92 208h296"
          className="scroll-draw stroke-inverse-primary draw-path"
          strokeWidth={6}
        />

        {/* The completed badge. */}
        <circle
          cx="400"
          cy="250"
          r="34"
          className="scroll-pop fill-inverse stroke-inverse-primary scroll-delay-2"
        />
        <circle
          cx="400"
          cy="250"
          r="26"
          className="scroll-pop fill-inverse-primary/20 stroke-none scroll-delay-2"
        />
        <path
          pathLength={1}
          d="M387 250l9 9 18-19"
          className="scroll-draw stroke-inverse-primary draw-path scroll-delay-3"
          strokeWidth={3}
        />

        {/* Small dots. */}
        <circle cx="40" cy="120" r="5" className="scroll-pop fill-inverse-primary stroke-none" />
        <circle
          cx="448"
          cy="90"
          r="4"
          className="scroll-pop fill-inverse-foreground stroke-none opacity-60 scroll-delay-1"
        />
        <circle
          cx="60"
          cy="290"
          r="4"
          className="scroll-pop fill-inverse-primary stroke-none scroll-delay-2"
        />
      </svg>
    </div>
  );
}
