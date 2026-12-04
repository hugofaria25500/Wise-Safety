import type { ReactNode } from 'react';
import { Links, Meta, type MetaFunction, Outlet, Scripts, ScrollRestoration } from 'react-router';
import '@/styles/globals.css';
import '@/i18n';
import { AppProviders } from '@/app/AppProviders';
import { CSP_NONCE } from '@/app/csp-nonce';
import { RouteErrorBoundary } from '@/app/RouteErrorBoundary';
import { Loader2Icon } from 'lucide-react';
import { DEFAULT_LANGUAGE } from '@/i18n/resources';

export const meta: MetaFunction = () => [{ title: 'WiseSafety' }];

/** The HTML document. Rendered at build time (it replaces index.html), then hydrated. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    // i18n sets `lang` from the user's language before hydration.
    <html lang={DEFAULT_LANGUAGE} suppressHydrationWarning>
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
