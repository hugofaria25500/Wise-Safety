import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Wordmark } from '@/components/Wordmark';
import { toSiteLanguage } from '@/features/site';

/** Layout for login and register: centered card, logo back to the public site. */
export function AuthLayout() {
  const { t, i18n } = useTranslation();

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-4">
      <div className="absolute top-4 right-4 flex gap-1">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <Link to={`/${toSiteLanguage(i18n.language)}`} aria-label={t('nav.site')}>
        <Wordmark />
      </Link>
      <main className="w-full max-w-sm">
        <Outlet />
      </main>
    </div>
  );
}
