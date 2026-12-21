'use client'

import { useCallback, useSyncExternalStore } from 'react'

export type Audience = 'find-work' | 'hire-staff'
export const AUDIENCE_STORAGE_KEY = 'aw-audience'
const DEFAULT_AUDIENCE: Audience = 'find-work'
const listeners = new Set<() => void>()

function read(): Audience {
  try {
    return localStorage.getItem(AUDIENCE_STORAGE_KEY) === 'hire-staff' ? 'hire-staff' : DEFAULT_AUDIENCE
  } catch {
    return DEFAULT_AUDIENCE
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const onStorage = (event: StorageEvent) => { if (event.key === AUDIENCE_STORAGE_KEY) onChange() }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** Saved header audience. "find-work" on the server and during hydration, then the stored value. */
export function useAudience() {
  const audience = useSyncExternalStore(subscribe, read, () => DEFAULT_AUDIENCE)
  const setAudience = useCallback((next: Audience) => {
    try { localStorage.setItem(AUDIENCE_STORAGE_KEY, next) } catch { /* Storage unavailable: lasts for this page only. */ }
    for (const listener of listeners) listener()
  }, [])
  return [audience, setAudience] as const
}
