/// <reference types="vite/client" />

// Interfaces (not types) are required here: they merge with Vite's own declarations.
/* eslint-disable @typescript-eslint/consistent-type-definitions */
interface ImportMetaEnv {
  /** API origin. Empty (default) = same origin; in dev Vite proxies /api to the backend. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
