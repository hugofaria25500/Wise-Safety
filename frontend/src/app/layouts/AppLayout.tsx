import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Wordmark } from '@/components/Wordmark';
import { toSiteLanguage } from '@/features/site';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { UserMenu } from './UserMenu';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
    isActive && 'bg-accent text-accent-foreground',
  );

/** Layout for logged-in pages: header with navigation + page content. */
export function AppLayout() {
  const { t, i18n } = useTranslation();
  const isAdmin = useAuthStore((state) => state.user?.role === 'ADMIN');

  return (
    <div className="min-h-svh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-6 lg:px-8">
          {/* The logo leads back to the public site, in the user's language. */}
          <Link to={`/${toSiteLanguage(i18n.language)}`} aria-label={t('nav.site')}>
            <Wordmark />
          </Link>
          <nav aria-label={t('nav.main')} className="flex flex-1 gap-1">
            <NavLink to="/formacao" className={navLinkClass}>
              {t('nav.training')}
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                {t('nav.admin')}
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
