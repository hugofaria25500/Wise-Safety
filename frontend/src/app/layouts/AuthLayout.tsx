import { ArrowLeftIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { Wordmark } from '@/components/Wordmark';
import { toSiteLanguage } from '@/features/site';
import { PreferencesBar } from './PreferencesBar';

/** Layout for login and register: the logo and the form card, centred on the screen, with the language and theme in a corner. */
export function AuthLayout() {
  const { t, i18n } = useTranslation();
  const siteHome = `/${toSiteLanguage(i18n.language)}`;

  return (
    <div className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden bg-background px-4 py-16">
      {/* Two soft glows in the logo colours, behind the card. */}
      <div className="absolute inset-0 -z-10 flex items-center justify-center" aria-hidden>
        <div className="size-96 -translate-x-1/3 -translate-y-1/4 rounded-full bg-logo-green/15 blur-3xl" />
        <div className="size-96 translate-x-1/3 translate-y-1/4 rounded-full bg-logo-blue/20 blur-3xl" />
      </div>

      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <Link to={siteHome} aria-label={t('nav.site')} className="rounded-md">
          <Wordmark className="text-xl" />
        </Link>
        <main className="w-full">
          <Outlet />
        </main>
        <Link
          to={siteHome}
          className="inline-flex items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          {t('authLayout.backToSite')}
        </Link>
      </div>

      {/* In the bottom padding of the page, so it never covers the form. */}
      <PreferencesBar className="absolute right-4 bottom-4" />
    </div>
  );
}
