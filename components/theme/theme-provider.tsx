'use client'

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { DARK_QUERY, isThemeChoice, resolveTheme, THEME_STORAGE_KEY, type ResolvedTheme, type ThemeChoice } from '@/lib/theme'

type ThemeContextValue = {
  /** The saved choice. "system" until mounted. */
  theme: ThemeChoice
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ThemeChoice) => void
  /** False during server render and hydration: render a neutral placeholder until true. */
  mounted: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const listeners = new Set<() => void>()

function readChoice(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeChoice(value) ? value : 'system'
  } catch {
    return 'system'
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const media = window.matchMedia(DARK_QUERY)
  const onStorage = (event: StorageEvent) => { if (event.key === THEME_STORAGE_KEY) onChange() }
  media.addEventListener('change', onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    media.removeEventListener('change', onChange)
    window.removeEventListener('storage', onStorage)
  }
}

const noopSubscribe = () => () => {}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const theme = useSyncExternalStore(subscribe, readChoice, () => 'system' as const)
  const systemPrefersDark = useSyncExternalStore(subscribe, () => window.matchMedia(DARK_QUERY).matches, () => false)
  const resolvedTheme = resolveTheme(theme, systemPrefersDark)

  // The head script sets the class before paint. This keeps it in step afterwards, and puts
  // it back after React's dev-only remount clears attributes on <html>.
  useLayoutEffect(() => {
    if (!mounted) return
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
  }, [mounted, resolvedTheme])

  const setTheme = useCallback((next: ThemeChoice) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage unavailable (private mode): the choice lasts for this page only.
    }
    document.documentElement.classList.toggle('dark', resolveTheme(next, window.matchMedia(DARK_QUERY).matches) === 'dark')
    for (const listener of listeners) listener()
  }, [])

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme, mounted }), [theme, resolvedTheme, setTheme, mounted])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}
