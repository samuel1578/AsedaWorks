export type ThemeChoice = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'aw-theme'
export const DARK_QUERY = '(prefers-color-scheme: dark)'
/** Browser bar colours (<meta name="theme-color">) for each resolved theme. */
export const THEME_COLORS: Record<ResolvedTheme, string> = { light: '#FFFFFF', dark: '#0F1B2D' }

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === 'light' || value === 'dark' || value === 'system'
}

/** Anything missing or invalid in storage counts as "system" (the pre-paint script does the same). */
export function normaliseThemeChoice(value: unknown): ThemeChoice {
  return isThemeChoice(value) ? value : 'system'
}

export function resolveTheme(choice: ThemeChoice, systemPrefersDark: boolean): ResolvedTheme {
  return choice === 'dark' || (choice === 'system' && systemPrefersDark) ? 'dark' : 'light'
}

/** Puts the `dark` class on <html> and points every theme-color meta at the resolved colour. */
export function applyResolvedTheme(theme: ResolvedTheme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) meta.content = THEME_COLORS[theme]
}

/**
 * Runs in <head> before first paint. Same rules as the provider: only "light" and "dark"
 * are honoured as stored values, anything else means "system". The theme-color metas may
 * come later in <head>, so they are updated again once the document is parsed.
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t!=="light"&&t!=="dark")t="system";var d=t==="dark"||(t==="system"&&window.matchMedia(${JSON.stringify(DARK_QUERY)}).matches);var c=d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)};document.documentElement.classList.toggle("dark",d);var m=function(){var l=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<l.length;i++)l[i].setAttribute("content",c)};m();document.addEventListener("DOMContentLoaded",m)}catch(e){}})()`
