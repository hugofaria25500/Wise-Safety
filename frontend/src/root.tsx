import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Links,
  Meta,
  type MetaFunction,
  Outlet,
  Scripts,
  ScrollRestoration,
  useParams,
} from 'react-router';
import '@/styles/globals.css';
import '@/i18n';
import { AppProviders } from '@/app/AppProviders';
import { CSP_NONCE } from '@/app/csp-nonce';
import { RouteErrorBoundary } from '@/app/RouteErrorBoundary';
import { Loader2Icon } from 'lucide-react';
import { SITE_LANGUAGES, isSiteLanguage } from '@/features/site';
import { DEFAULT_LANGUAGE } from '@/i18n/resources';

export const meta: MetaFunction = () => [{ title: 'WiseSafety' }];

/** The HTML document. Rendered at build time (it replaces index.html), then hydrated. */
export function Layout({ children }: { children: ReactNode }) {
  const { lang } = useParams();
  const { i18n } = useTranslation();
  // Public pages: the URL's language. Elsewhere: the user's (unknown when the SPA shell is
  // built, hence suppressHydrationWarning).
  const htmlLang = isSiteLanguage(lang)
    ? SITE_LANGUAGES[lang]
    : (i18n.resolvedLanguage ?? DEFAULT_LANGUAGE);

  return (
    <html lang={htmlLang} suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="color-scheme" content="light dark" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration nonce={CSP_NONCE} />
        <Scripts nonce={CSP_NONCE} />
      </body>
    </html>
  );
}

export default function Root() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  );
}

/**
 * Shown while the app's code loads. It is written into the HTML at build time, when the user's
 * language is unknown, so it has no text: translated text would not match the first client render.
 */
export function HydrateFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center" aria-busy="true">
      <Loader2Icon className="size-6 animate-spin text-muted-foreground" aria-hidden />
    </div>
  );
}

export function ErrorBoundary() {
  return <RouteErrorBoundary />;
}
