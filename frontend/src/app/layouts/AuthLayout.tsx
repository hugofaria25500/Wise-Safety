import { ArrowLeftIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Wordmark } from '@/components/Wordmark';
import { toSiteLanguage } from '@/features/site';

/** Layout for login and register: the logo and the form card, centred on the screen. */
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

      <div className="absolute top-4 right-4 flex gap-1">
        <LanguageSwitcher />
        <ThemeToggle />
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
    </div>
  );
}
