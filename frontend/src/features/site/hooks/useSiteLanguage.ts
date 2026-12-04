import { useParams } from 'react-router';
import { DEFAULT_SITE_LANGUAGE, isSiteLanguage, type SiteLanguage } from '../site-language';

/** The language of the public page being shown, from its URL (/pt/..., /en/...). */
export function useSiteLanguage(): SiteLanguage {
  const { lang } = useParams();
  return isSiteLanguage(lang) ? lang : DEFAULT_SITE_LANGUAGE;
}
