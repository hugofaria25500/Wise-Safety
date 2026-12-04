import authEn from './locales/en/auth.json';
import commonEn from './locales/en/common.json';
import errorsEn from './locales/en/errors.json';
import projectsEn from './locales/en/projects.json';
import authPt from './locales/pt-PT/auth.json';
import commonPt from './locales/pt-PT/common.json';
import errorsPt from './locales/pt-PT/errors.json';
import projectsPt from './locales/pt-PT/projects.json';

export const DEFAULT_LANGUAGE = 'pt-PT';
export const SUPPORTED_LANGUAGES = ['pt-PT', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const defaultNS = 'common';

/** One namespace per feature. Add a new feature's JSON to BOTH languages. */
export const resources = {
  'pt-PT': { common: commonPt, auth: authPt, projects: projectsPt, errors: errorsPt },
  en: { common: commonEn, auth: authEn, projects: projectsEn, errors: errorsEn },
} as const;
