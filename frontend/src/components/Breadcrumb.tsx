import { ChevronRightIcon } from 'lucide-react';
import { Link } from 'react-router';

export type BreadcrumbItem = { label: string; to?: string };

type BreadcrumbProps = {
  /** Accessible name of the navigation landmark. */
  label: string;
  /** From the top level down to the current page (the last item has no link). */
  items: BreadcrumbItem[];
};

/** Where the visitor is: a trail of links ending with the current page. */
export function Breadcrumb({ label, items }: BreadcrumbProps) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1">
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={isLast ? 'font-medium text-foreground' : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRightIcon className="size-4" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
