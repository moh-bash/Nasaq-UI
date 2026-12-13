import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import enCommon from './locales/en/common.json';
import enNavigation from './locales/en/navigation.json';
import enDocumentation from './locales/en/documentation.json';
import enPlayground from './locales/en/playground.json';
import enComponents from './locales/en/components.json';
import arCommon from './locales/ar/common.json';
import arNavigation from './locales/ar/navigation.json';
import arDocumentation from './locales/ar/documentation.json';
import arPlayground from './locales/ar/playground.json';
import arComponents from './locales/ar/components.json';

export const LANGUAGE_STORAGE_KEY = 'nasaq.language';

const languageDetector = new LanguageDetector();
languageDetector.addDetector({
  name: 'nasaqPriority',
  lookup() {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
    const browser = navigator.languages?.[0] || navigator.language || 'en';
    return browser.toLowerCase().startsWith('ar') ? 'ar' : 'en';
  },
  cacheUserLanguage(language) {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  },
});

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        common: enCommon,
        navigation: enNavigation,
        documentation: enDocumentation,
        playground: enPlayground,
        components: enComponents,
      },
      ar: {
        common: arCommon,
        navigation: arNavigation,
        documentation: arDocumentation,
        playground: arPlayground,
        components: arComponents,
      },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    ns: ['common', 'navigation', 'documentation', 'playground', 'components'],
    defaultNS: 'common',
    detection: { order: ['nasaqPriority'], caches: ['localStorage'] },
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    returnEmptyString: false,
  });

export function applyDocumentLanguage(language) {
  const normalized = language === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = normalized;
  document.documentElement.dir = normalized === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.language = normalized;
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
}

applyDocumentLanguage(i18n.resolvedLanguage || i18n.language);

i18n.on('languageChanged', (language) => {
  applyDocumentLanguage(language);
  if (language === 'ar' || language === 'en') {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }
});

export default i18n;
