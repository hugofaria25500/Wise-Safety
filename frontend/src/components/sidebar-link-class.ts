import { cn } from '@/lib/utils';

/** Class of a sidebar entry (use as the `className` of a `NavLink`). */
export const sidebarLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
    isActive && 'bg-accent text-accent-foreground',
  );
