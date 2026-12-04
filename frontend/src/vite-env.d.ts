/// <reference types="vite/client" />

// Interfaces (not types) are required here: they merge with Vite's own declarations.
/* eslint-disable @typescript-eslint/consistent-type-definitions */
interface ImportMetaEnv {
  /** API origin. Empty (default) = same origin; in dev Vite proxies /api to the backend. */
  readonly VITE_API_BASE_URL?: string;
  /** Public site origin for canonical URLs and link previews (default http://localhost:3000). */
  readonly VITE_SITE_URL?: string;
}

/** Year of the build (vite.config.ts `define`). */
declare const __BUILD_YEAR__: number;

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
