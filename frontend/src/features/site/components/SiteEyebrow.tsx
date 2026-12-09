import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SiteEyebrowProps = {
  children: ReactNode;
  /** `inverse` on the public site's dark bands. */
  tone?: 'default' | 'inverse';
};

/** Small label above a section title, led by a thin rule. */
export function SiteEyebrow({ children, tone = 'default' }: SiteEyebrowProps) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 text-sm font-medium tracking-widest uppercase',
        tone === 'inverse' ? 'text-inverse-primary' : 'text-highlight',
      )}
    >
      <span className="h-px w-10 scroll-grow-x bg-current" aria-hidden />
      {children}
    </p>
  );
}
