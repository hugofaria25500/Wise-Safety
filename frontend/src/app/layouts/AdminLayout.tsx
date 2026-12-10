import { BuildingIcon, LayoutDashboardIcon, LibraryIcon, UsersIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { sidebarLinkClass } from '@/components/sidebar-link-class';
import { AppShell } from './AppShell';

/** Admin area: the section navigation in the sidebar, the page beside it. */
export function AdminLayout() {
  const { t } = useTranslation('admin');

  return (
    <AppShell
      menuLabel={t('nav.menu')}
      navigation={(closeMenu) => (
        <nav aria-label={t('nav.label')}>
          <ul className="space-y-1">
            <li>
              <NavLink to="/admin" end className={sidebarLinkClass} onClick={closeMenu}>
                <LayoutDashboardIcon className="size-4" aria-hidden />
                {t('nav.overview')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/cursos" className={sidebarLinkClass} onClick={closeMenu}>
                <LibraryIcon className="size-4" aria-hidden />
                {t('nav.courses')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/utilizadores" className={sidebarLinkClass} onClick={closeMenu}>
                <UsersIcon className="size-4" aria-hidden />
                {t('nav.users')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/organizacoes" className={sidebarLinkClass} onClick={closeMenu}>
                <BuildingIcon className="size-4" aria-hidden />
                {t('nav.organizations')}
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    />
  );
}
