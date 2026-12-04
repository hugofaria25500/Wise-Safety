import { type RouteConfigEntry, index, route } from '@react-router/dev/routes';

/**
 * Public website, one tree per language (/pt, /en). An unknown first segment (/fr) also lands
 * here and shows the not-found page.
 */
export const siteRoutes: RouteConfigEntry[] = [
  route(':lang', 'features/site/layouts/SiteLayout.tsx', [
    index('features/site/pages/HomePage.tsx'),
  ]),
];

/** Public pages written to HTML at build time, for search engines and link previews. */
export const SITE_PRERENDER_PATHS = ['/pt', '/en'];
