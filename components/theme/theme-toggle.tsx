'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/theme/theme-provider'
import type { ThemeChoice } from '@/lib/theme'

const NEXT: Record<ThemeChoice, ThemeChoice> = { light: 'dark', dark: 'system', system: 'light' }
const ICONS = { light: Sun, dark: Moon, system: Monitor } as const

/** Cycles light → dark → system. The icon shows the current choice; the label says what a press does. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme, mounted } = useTheme()

  // Same box on the server and during hydration, so the markup matches and nothing shifts.
  if (!mounted) return <span className={`theme-toggle theme-toggle-placeholder ${className}`} aria-hidden="true" />

  const next = NEXT[theme]
  const Icon = ICONS[theme]
  return (
    <button className={`theme-toggle ${className}`} type="button" onClick={() => setTheme(next)} aria-label={`Switch to ${next} theme (current: ${theme})`}>
      <Icon aria-hidden="true" />
    </button>
  )
}
