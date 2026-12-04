import type { Config } from '@react-router/dev/config';
import { SITE_PRERENDER_PATHS } from './src/features/site/routes.ts';

// Framework mode without a Node server (ADR 0008): `ssr: false` builds static files for nginx.
// Public pages are prerendered, so they ship as full HTML for search engines and link previews.
export default {
  appDirectory: 'src',
  ssr: false,
  prerender: SITE_PRERENDER_PATHS,
} satisfies Config;
