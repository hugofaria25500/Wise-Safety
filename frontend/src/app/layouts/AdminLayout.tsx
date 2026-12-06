import {
  BuildingIcon,
  GraduationCapIcon,
  LayoutDashboardIcon,
  LibraryIcon,
  UsersIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { SidebarLayout } from '@/components/SidebarLayout';
import { sidebarLinkClass } from '@/components/sidebar-link-class';

/** Admin area: the section navigation on the side, the page on the right. */
export function AdminLayout() {
  const { t } = useTranslation('admin');

  return (
    <SidebarLayout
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
              <NavLink to="/admin/utilizadores" className={sidebarLinkClass} onClick={closeMenu}>
                <UsersIcon className="size-4" aria-hidden />
                {t('nav.users')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/formacoes" className={sidebarLinkClass} onClick={closeMenu}>
                <LibraryIcon className="size-4" aria-hidden />
                {t('nav.training')}
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin/organizacoes" className={sidebarLinkClass} onClick={closeMenu}>
                <BuildingIcon className="size-4" aria-hidden />
                {t('nav.organizations')}
              </NavLink>
            </li>
            <li className="mt-4 border-t pt-4">
              <NavLink to="/formacao" className={sidebarLinkClass} onClick={closeMenu}>
                <GraduationCapIcon className="size-4" aria-hidden />
                {t('nav.trainee')}
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    />
  );
}
