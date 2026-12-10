import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation } from 'react-router';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Wordmark } from '@/components/Wordmark';
import { cn } from '@/lib/utils';
import { toSiteLanguage } from '@/features/site';
import { UserMenu } from './UserMenu';

/** Layout for logged-in pages: header with navigation + page content. */
export function AppLayout() {
  const { t, i18n } = useTranslation();
  // The training area wears the public site's look: soft tones and a logo-colour line under the header.
  const isTraining = useLocation().pathname.startsWith('/formacao');

  return (
    <div className={cn('min-h-svh bg-background', isTraining && 'training-tones')}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>
      <header
        className={cn(
          'border-b',
          isTraining &&
            'sticky top-0 z-40 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 md:px-6 lg:px-8">
          {/* The logo leads back to the public site, in the user's language. */}
          <Link to={`/${toSiteLanguage(i18n.language)}`} aria-label={t('nav.site')}>
            <Wordmark />
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
            <UserMenu />
          </div>
        </div>
        {isTraining && (
          <div className="h-0.5 bg-linear-to-r from-logo-green to-logo-blue" aria-hidden />
        )}
      </header>
      <main id="main" className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
