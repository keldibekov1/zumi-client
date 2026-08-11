import { createContext, useContext } from 'react'

export const THEMES = ['light', 'dark', 'system'] as const
export type Theme = (typeof THEMES)[number]

export const THEME_STORAGE_KEY = 'zumi.theme'

export interface ThemeValue {
  /** Foydalanuvchi tanlagan qiymat ('system' ham bo'lishi mumkin) */
  theme: Theme
  /** Hozir amalda qo'llanayotgan tema */
  resolved: 'light' | 'dark'
  setTheme: (theme: Theme) => void
}

/**
 * Kontekst va hook provayderdan alohida faylda: bir fayl ham komponent,
 * ham oddiy funksiya eksport qilsa, Fast Refresh ishlamay qoladi.
 */
export const ThemeContext = createContext<ThemeValue | null>(null)

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme faqat ThemeProvider ichida ishlaydi')
  return value
}
