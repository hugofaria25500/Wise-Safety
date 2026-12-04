import 'i18next';
import type { defaultNS, resources } from './resources';

// Interface (not type) is required: it merges with i18next's declaration.
/* eslint-disable @typescript-eslint/consistent-type-definitions */
// Type-safe translation keys: t('training:myCourses.title') is checked at compile time.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    resources: (typeof resources)['en'];
  }
}
