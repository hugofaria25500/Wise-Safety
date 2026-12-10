import { useMemo } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { Outlet, useParams } from 'react-router';
import { NotFoundPage } from '@/components/NotFoundPage';
import { useForceLightTheme } from '@/hooks/useForceLightTheme';
import i18n from '@/i18n';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { SITE_LANGUAGES, type SiteLanguage, isSiteLanguage } from '../site-language';

/** Layout of the public site (/pt/..., /en/...). Any other first segment is a 404. */
export default function SiteLayout() {
  const { lang } = useParams();
  if (!isSiteLanguage(lang)) return <NotFoundPage />;
  return <SiteShell language={lang} />;
}

/**
 * The page language comes from the URL, not from the visitor's saved preference. Pages render
 * with their own i18n instance so the HTML written at build time and the first render in the
 * browser use the same language. The visitor's saved language (used by the training area)
 * changes only when they pick one with the PT/EN links.
 */
function SiteShell({ language }: { language: SiteLanguage }) {
  const pageI18n = useMemo(() => i18n.cloneInstance({ lng: SITE_LANGUAGES[language] }), [language]);

  return (
    <I18nextProvider i18n={pageI18n}>
      <SitePage />
    </I18nextProvider>
  );
}

function SitePage() {
  const { t } = useTranslation();
  // The public site is designed in light; its dark bands (hero, training, footer) stay dark in both themes.
  useForceLightTheme();
  return (
    <div className="site-tones flex min-h-svh flex-col bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t('skipToContent')}
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
