'use client'

import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { applyResolvedTheme, DARK_QUERY, normaliseThemeChoice, resolveTheme, THEME_STORAGE_KEY, type ResolvedTheme, type ThemeChoice } from '@/lib/theme'

type ThemeContextValue = {
  /** The saved choice. "system" until mounted. */
  theme: ThemeChoice
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ThemeChoice) => void
  /** False during server render and hydration: render a neutral placeholder until true. */
  mounted: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

// Same-tab changes notify these listeners; other tabs arrive through the `storage` event.
const choiceListeners = new Set<() => void>()
// Used only when localStorage is unavailable (e.g. blocked storage): the choice lasts for this page.
let memoryChoice: ThemeChoice = 'system'

function readChoice(): ThemeChoice {
  try {
    return normaliseThemeChoice(localStorage.getItem(THEME_STORAGE_KEY))
  } catch {
    return memoryChoice
  }
}

function subscribeChoice(onChange: () => void) {
  choiceListeners.add(onChange)
  const onStorage = (event: StorageEvent) => {
    // key === null means storage was cleared in another tab.
    if (event.key === THEME_STORAGE_KEY || event.key === null) onChange()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    choiceListeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** Listens to the OS setting. Only subscribed while the choice is "system". */
function subscribeSystem(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const noSubscription = () => () => {}
const systemSnapshot = () => window.matchMedia(DARK_QUERY).matches

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(noSubscription, () => true, () => false)
  const theme = useSyncExternalStore(subscribeChoice, readChoice, () => 'system' as const)
  // Swapping the subscribe function makes React drop the media listener when the choice
  // isn't "system" and add it back when it is.
  const systemPrefersDark = useSyncExternalStore(theme === 'system' ? subscribeSystem : noSubscription, systemSnapshot, () => false)
  const resolvedTheme = resolveTheme(theme, systemPrefersDark)

  // The head script sets the class before paint. This keeps <html> and the theme-color meta
  // in step afterwards (toggle, other tabs, OS changes), and restores the class after
  // React's dev-only remount clears attributes on <html>.
  useLayoutEffect(() => {
    if (mounted) applyResolvedTheme(resolvedTheme)
  }, [mounted, resolvedTheme])

  const setTheme = useCallback((next: ThemeChoice) => {
    memoryChoice = next
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage unavailable: readChoice falls back to memoryChoice.
    }
    for (const listener of choiceListeners) listener()
  }, [])

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme, mounted }), [theme, resolvedTheme, setTheme, mounted])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}
