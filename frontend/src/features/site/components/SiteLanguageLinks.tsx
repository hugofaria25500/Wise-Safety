import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { cn } from '@/lib/utils';
import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { SITE_LANGUAGES, type SiteLanguage, switchLanguagePath } from '../site-language';

type SiteLanguageLinksProps = { className?: string };

/** "PT EN" as real links to the same page in each language (crawlable, unlike a dropdown). */
export function SiteLanguageLinks({ className }: SiteLanguageLinksProps) {
  const { t } = useTranslation('site');
  const current = useSiteLanguage();
  const { pathname, hash } = useLocation();

  return (
    <nav aria-label={t('language.label')} className={cn('flex items-center', className)}>
      {(Object.keys(SITE_LANGUAGES) as SiteLanguage[]).map((language) => (
        <Link
          key={language}
          to={switchLanguagePath(pathname, language) + hash}
          lang={SITE_LANGUAGES[language]}
          hrefLang={SITE_LANGUAGES[language]}
          aria-current={language === current ? 'true' : undefined}
          aria-label={t(`language.${language}`)}
          className={cn(
            'rounded-md px-2 py-1 text-xs font-semibold uppercase transition-opacity',
            language === current ? 'opacity-100' : 'opacity-60 hover:opacity-100',
          )}
        >
          {language}
        </Link>
      ))}
    </nav>
  );
}
