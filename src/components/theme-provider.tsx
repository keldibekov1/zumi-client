import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  THEME_STORAGE_KEY,
  ThemeContext,
  THEMES,
} from '@/lib/theme-context'
import type { Theme, ThemeValue } from '@/lib/theme-context'

function readStored(): Theme {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return (THEMES as readonly string[]).includes(stored ?? '')
    ? (stored as Theme)
    : 'system'
}

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

/**
 * Tema boshqaruvi.
 *
 * `<html>` ga har doim aniq `light` yoki `dark` klassi yoziladi — hatto
 * "tizim bo'yicha" tanlanganda ham. Shu tufayli Tailwind'ning `dark:`
 * variantlari va shadcn komponentlari bir xil ishlaydi; CSS'dagi
 * `prefers-color-scheme` bloki esa faqat JS yuklangunicha zaxira bo'lib turadi.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readStored)
  const [systemDark, setSystemDark] = useState(systemPrefersDark)

  // Tizim sozlamasi o'zgarsa (foydalanuvchi OS'da temani almashtirsa) kuzatamiz
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)

    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const resolved: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(resolved)
    root.style.colorScheme = resolved
  }, [resolved])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    localStorage.setItem(THEME_STORAGE_KEY, next)
  }, [])

  const value = useMemo<ThemeValue>(
    () => ({ theme, resolved, setTheme }),
    [theme, resolved, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
