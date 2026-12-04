import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, defaultNS, resources } from './resources';

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    defaultNS,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: SUPPORTED_LANGUAGES,
    // The browser language is matched to the closest supported one: "en-US" → "en",
    // "pt" / "pt-BR" → "pt-PT"; anything else → fallbackLng. Don't add
    // `nonExplicitSupportedLngs`: it reduces "pt-PT" to "pt", which isn't in the list, so the UI
    // would show raw keys (see i18n.test.ts).
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'language',
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false }, // React already escapes
  });

// Keep <html lang> in sync for screen readers and browser features. Skipped when the HTML is
// rendered in Node (build and dev server), where there is no document.
i18n.on('languageChanged', (language) => {
  if (typeof document !== 'undefined') document.documentElement.lang = language;
});

export default i18n;
