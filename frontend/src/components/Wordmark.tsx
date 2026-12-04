import { ShieldCheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Placeholder logo until WiseSafety provides its own (public-website spec §10): a shield and
// the brand name with "Wise" in bold. Brand names are not translated.
const WISE = 'Wise';
const SAFETY = 'Safety';

type WordmarkProps = {
  className?: string;
  /** `inverse` on the public site's dark bands. */
  tone?: 'default' | 'inverse';
};

/** The WiseSafety logo as text. Colors follow the surrounding text; the shield uses the brand. */
export function Wordmark({ className, tone = 'default' }: WordmarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-lg tracking-tight', className)}>
      <ShieldCheckIcon
        className={cn('size-6', tone === 'inverse' ? 'text-inverse-primary' : 'text-primary')}
        aria-hidden
      />
      <span>
        <span className="font-semibold">{WISE}</span>
        <span className="font-normal">{SAFETY}</span>
      </span>
    </span>
  );
}
