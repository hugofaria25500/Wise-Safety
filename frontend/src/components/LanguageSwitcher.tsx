import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES } from '@/i18n/resources';
import { preferenceButtonClass } from './preference-button-class';

/**
 * "PT EN": the app's language, as two small buttons. i18next remembers the choice; the public
 * site's PT / EN links change the same preference.
 */
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  return (
    <div role="group" aria-label={t('language.label')} className="flex items-center gap-0.5">
      {SUPPORTED_LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-pressed={i18n.resolvedLanguage === language}
          title={t(`language.${language}`)}
          onClick={() => {
            void i18n.changeLanguage(language);
          }}
          className={preferenceButtonClass(i18n.resolvedLanguage === language)}
        >
          {language.slice(0, 2).toUpperCase()}
        </button>
      ))}
    </div>
  );
}
