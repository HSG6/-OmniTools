import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ar from './locales/ar.json';

export const supportedLanguages = ['en', 'ar'] as const;
export type Language = (typeof supportedLanguages)[number];

const savedLanguage = typeof window !== 'undefined' ? window.localStorage.getItem('omnitools-language') : null;
const initialLanguage = supportedLanguages.includes(savedLanguage as Language) ? (savedLanguage as Language) : 'en';

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnObjects: true,
});

export const setLanguage = (language: Language) => {
  void i18n.changeLanguage(language);
  window.localStorage.setItem('omnitools-language', language);
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
};

export default i18n;
