import type { ReactNode } from 'react';

export type ServiceKey =
  | 'internalPlans'
  | 'selfProtection'
  | 'fireProjects'
  | 'eventPlans'
  | 'audits'
  | 'training'
  | 'anpcInspection'
  | 'safetyRecords'
  | 'civilProtection';

/** A line of a drawing: it redraws itself when the card around it (`group`) is hovered. */
function Line({ d }: { d: string }) {
  return <path d={d} pathLength={1} className="draw-path group-hover:animate-draw" />;
}

/** A soft filled shape behind the lines. */
function Soft({ children }: { children: ReactNode }) {
  return <g className="fill-current stroke-none opacity-20">{children}</g>;
}

const DRAWINGS: Record<ServiceKey, ReactNode> = {
  internalPlans: (
    <>
      <Soft>
        <rect x="14" y="10" width="36" height="46" rx="4" />
      </Soft>
      <Line d="M18 10h28a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z" />
      <Line d="M25 6h14v8H25z" />
      <Line d="M22 26h20M22 34h20" />
      <Line d="M22 45l4 4 8-8" />
    </>
  ),
  selfProtection: (
    <>
      <Soft>
        <path d="M32 8l20 7v15c0 13-8.5 22-20 26C20.5 52 12 43 12 30V15z" />
      </Soft>
      <Line d="M32 8l20 7v15c0 13-8.5 22-20 26C20.5 52 12 43 12 30V15z" />
      <Line d="M23 31l6 6 12-12" />
    </>
  ),
  fireProjects: (
    <>
      <Soft>
        <path d="M32 56a6 6 0 0 1-6-6c0-4 3-6 6-10 3 4 6 6 6 10a6 6 0 0 1-6 6z" />
      </Soft>
      <Line d="M32 8c2 10 14 16 14 30a14 14 0 0 1-28 0c0-7 4-11 7-14 0 5 3 8 6 8 0-8-3-14 1-24z" />
      <Line d="M32 56a6 6 0 0 1-6-6c0-4 3-6 6-10 3 4 6 6 6 10a6 6 0 0 1-6 6z" />
    </>
  ),
  eventPlans: (
    <>
      <Soft>
        <circle cx="32" cy="20" r="6" />
      </Soft>
      <Line d="M26 20a6 6 0 1 0 12 0 6 6 0 1 0-12 0" />
      <Line d="M20 52v-6a12 12 0 0 1 24 0v6z" />
      <Line d="M10 26a5 5 0 1 0 10 0 5 5 0 1 0-10 0" />
      <Line d="M6 50v-4a9 9 0 0 1 9-9" />
      <Line d="M44 26a5 5 0 1 0 10 0 5 5 0 1 0-10 0" />
      <Line d="M58 50v-4a9 9 0 0 0-9-9" />
    </>
  ),
  audits: (
    <>
      <Soft>
        <circle cx="40" cy="42" r="10" />
      </Soft>
      <Line d="M34 56H16V8h20l10 10v10" />
      <Line d="M24 24h12M24 32h8" />
      <Line d="M30 42a10 10 0 1 0 20 0 10 10 0 1 0-20 0" />
      <Line d="M47 49l9 9" />
    </>
  ),
  training: (
    <>
      <Soft>
        <path d="M10 26v12h10l20 12V14L20 26z" />
      </Soft>
      <Line d="M10 26v12h10l20 12V14L20 26z" />
      <Line d="M20 38l4 14h6l-3-13" />
      <Line d="M48 24a12 12 0 0 1 0 16" />
      <Line d="M54 18a20 20 0 0 1 0 28" />
    </>
  ),
  anpcInspection: (
    <>
      <Soft>
        <circle cx="32" cy="28" r="16" />
      </Soft>
      <Line d="M16 28a16 16 0 1 0 32 0 16 16 0 1 0-32 0" />
      <Line d="M24 28l6 6 10-12" />
      <Line d="M24 42l-4 16 12-6 12 6-4-16" />
    </>
  ),
  safetyRecords: (
    <>
      <Soft>
        <path d="M8 18a4 4 0 0 1 4-4h14l6 6h20a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" />
      </Soft>
      <Line d="M8 18a4 4 0 0 1 4-4h14l6 6h20a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" />
      <Line d="M24 38l6 6 12-12" />
    </>
  ),
  civilProtection: (
    <>
      <Soft>
        <path d="M8 14l16-6 16 6 16-6v42l-16 6-16-6-16 6z" />
      </Soft>
      <Line d="M8 14l16-6 16 6 16-6v42l-16 6-16-6-16 6z" />
      <Line d="M24 8v42M40 14v42" />
    </>
  ),
};

type ServiceIllustrationProps = { service: ServiceKey };

/** A small line drawing for one service. Decorative: the card's title says what it is. */
export function ServiceIllustration({ service }: ServiceIllustrationProps) {
  return (
    <span className="flex size-16 items-center justify-center rounded-lg bg-highlight/10 text-highlight transition-colors duration-500 ease-out group-hover:bg-highlight group-hover:text-background">
      <svg
        viewBox="0 0 64 64"
        className="size-11 fill-none stroke-current stroke-2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {DRAWINGS[service]}
      </svg>
    </span>
  );
}
