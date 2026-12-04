import academyEn from './locales/en/academy.json';
import adminEn from './locales/en/admin.json';
import authEn from './locales/en/auth.json';
import commonEn from './locales/en/common.json';
import errorsEn from './locales/en/errors.json';
import organizationsEn from './locales/en/organizations.json';
import siteEn from './locales/en/site.json';
import academyPt from './locales/pt-PT/academy.json';
import adminPt from './locales/pt-PT/admin.json';
import authPt from './locales/pt-PT/auth.json';
import commonPt from './locales/pt-PT/common.json';
import errorsPt from './locales/pt-PT/errors.json';
import organizationsPt from './locales/pt-PT/organizations.json';
import sitePt from './locales/pt-PT/site.json';

export const DEFAULT_LANGUAGE = 'pt-PT';
export const SUPPORTED_LANGUAGES = ['pt-PT', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const defaultNS = 'common';

/** One namespace per feature. Add a new feature's JSON to BOTH languages. */
export const resources = {
  'pt-PT': {
    common: commonPt,
    auth: authPt,
    academy: academyPt,
    admin: adminPt,
    organizations: organizationsPt,
    site: sitePt,
    errors: errorsPt,
  },
  en: {
    common: commonEn,
    auth: authEn,
    academy: academyEn,
    admin: adminEn,
    organizations: organizationsEn,
    site: siteEn,
    errors: errorsEn,
  },
} as const;
