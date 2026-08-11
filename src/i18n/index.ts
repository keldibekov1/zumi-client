import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { enUS, ru, uz } from 'date-fns/locale'
import type { Locale } from 'date-fns'

import uzJson from './locales/uz.json'
import enJson from './locales/en.json'
import ruJson from './locales/ru.json'

export const LANGUAGES = ['uz', 'en', 'ru'] as const
export type Language = (typeof LANGUAGES)[number]

export const STORAGE_KEY = 'zumi.lang'

/** Kalendar va sana formatlari uchun date-fns lokali */
const DATE_LOCALES: Record<Language, Locale> = { uz, en: enUS, ru }

export function dateLocale(language: string): Locale {
  return DATE_LOCALES[language as Language] ?? uz
}

/** `toLocaleDateString` uchun BCP-47 tegi */
export function intlLocale(language: string): string {
  return { uz: 'uz-UZ', en: 'en-US', ru: 'ru-RU' }[language as Language] ?? 'uz-UZ'
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      uz: { translation: uzJson },
      en: { translation: enJson },
      ru: { translation: ruJson },
    },
    fallbackLng: 'uz',
    supportedLngs: LANGUAGES,
    // Faqat asosiy tilni olamiz: "ru-RU" -> "ru"
    load: 'languageOnly',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: STORAGE_KEY,
      caches: ['localStorage'],
    },
    interpolation: {
      // React o'zi qochirib beradi
      escapeValue: false,
    },
  })

// <html lang> ekran o'quvchilar va brauzer uchun to'g'ri bo'lsin
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
})

export default i18n
