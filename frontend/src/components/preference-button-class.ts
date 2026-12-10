import { cn } from '@/lib/utils';

/** Class of the small, quiet buttons of the display preferences (theme, language): the current one stands out. */
export const preferenceButtonClass = (isCurrent: boolean) =>
  cn(
    'inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
    isCurrent ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
  );
