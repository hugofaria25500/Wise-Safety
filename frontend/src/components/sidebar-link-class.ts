import { cn } from '@/lib/utils';

/** Class of a sidebar entry (use as the `className` of a `NavLink`): the brand's blue wash when current. */
export const sidebarLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
    isActive && 'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary',
  );
