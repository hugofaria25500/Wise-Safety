import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Wordmark } from '@/components/Wordmark';
import { SitePhoto, toSiteLanguage } from '@/features/site';

/**
 * Layout for login and register, split in half on wide screens: the brand side (logo, photo and
 * tagline) on the left, the form on the right. Narrow screens show only the form, under the logo.
 */
export function AuthLayout() {
  const { t, i18n } = useTranslation();
  const siteHome = `/${toSiteLanguage(i18n.language)}`;

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="relative isolate hidden flex-col justify-between overflow-hidden bg-inverse p-12 text-inverse-foreground lg:flex">
        <SitePhoto
          photo="training"
          sizes="50vw"
          isDecorative
          className="absolute inset-0 -z-10 size-full"
        />
        {/* Darkens the photo most where the text sits, so it stays readable. */}
        <div
          className="absolute inset-0 -z-10 bg-linear-to-t from-inverse via-inverse/75 to-inverse/60"
          aria-hidden
        />
        <Link
          to={siteHome}
          aria-label={t('nav.site')}
          className="self-start rounded-md focus-visible:outline-inverse-ring"
        >
          <Wordmark tone="inverse" />
        </Link>
        <div className="max-w-md">
          <p className="font-serif text-4xl font-normal tracking-tight text-balance">
            {t('authLayout.title')}
          </p>
          <p className="mt-4 text-lg text-pretty text-inverse-muted-foreground">
            {t('authLayout.lead')}
          </p>
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center gap-6 bg-background p-4">
        <div className="absolute top-4 right-4 flex gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
        <Link to={siteHome} aria-label={t('nav.site')} className="lg:hidden">
          <Wordmark />
        </Link>
        <main className="w-full max-w-sm">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
