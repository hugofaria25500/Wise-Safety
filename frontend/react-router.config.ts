import type { Config } from '@react-router/dev/config';

// Framework mode without a Node server (ADR 0008): `ssr: false` builds static files for nginx.
// Public pages will be listed in `prerender` so they ship as full HTML.
export default {
  appDirectory: 'src',
  ssr: false,
} satisfies Config;
