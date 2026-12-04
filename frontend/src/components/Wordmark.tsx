import { cn } from '@/lib/utils';
import { BrandMark } from './BrandMark';

// Brand names are not translated. "Safety" takes the green of the logo's "S".
const WISE = 'Wise';
const SAFETY = 'Safety';

type WordmarkProps = {
  className?: string;
  /** `inverse` on the public site's dark bands. */
  tone?: 'default' | 'inverse';
};

/** The WiseSafety logo: the "WS" symbol and the brand name. */
export function Wordmark({ className, tone = 'default' }: WordmarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-lg tracking-tight', className)}>
      <BrandMark className="size-9" />
      <span>
        <span className="font-semibold">{WISE}</span>
        <span
          className={cn(
            'font-medium',
            tone === 'inverse' ? 'text-inverse-primary' : 'text-highlight',
          )}
        >
          {SAFETY}
        </span>
      </span>
    </span>
  );
}
