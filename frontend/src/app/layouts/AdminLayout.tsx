import { Building2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router';
import { cn } from '@/lib/utils';

/** Admin area: section navigation on the side, the page on the right. */
export function AdminLayout() {
  const { t } = useTranslation('admin');

  return (
    <div className="flex flex-col gap-6 md:flex-row md:gap-8">
      <nav aria-label={t('nav.label')} className="md:w-52 md:shrink-0">
        <ul className="flex gap-1 md:flex-col">
          <li>
            <NavLink
              to="/admin/organizacoes"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                  isActive && 'bg-accent text-accent-foreground',
                )
              }
            >
              <Building2Icon className="size-4" aria-hidden />
              {t('nav.organizations')}
            </NavLink>
          </li>
        </ul>
      </nav>
      <div className="min-w-0 flex-1 space-y-6">
        <Outlet />
      </div>
    </div>
  );
}
