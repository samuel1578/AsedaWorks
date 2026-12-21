'use client'

import { m } from 'motion/react'
import { useSyncExternalStore, type ReactNode } from 'react'
import { MaxFeatures } from '@/components/motion/max-features'
import type { Audience } from '@/hooks/use-audience'
import { HEADER_SPRING } from '@/lib/motion'

const SEGMENTS: { value: Audience; label: string }[] = [
  { value: 'find-work', label: 'Find work' },
  { value: 'hire-staff', label: 'Hire staff' },
]

// Matches the CSS breakpoint where the switch is shown.
const DESKTOP_QUERY = '(min-width: 1024px)'
const subscribeDesktop = (onChange: () => void) => {
  const media = window.matchMedia(DESKTOP_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** Loads layout animations (domMax) only where the switch is visible, so phones never fetch them. */
function DesktopLayoutFeatures({ children }: { children: ReactNode }) {
  const desktop = useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => false)
  return desktop ? <MaxFeatures>{children}</MaxFeatures> : <>{children}</>
}

/** Two-segment switch. Only changes which primary button the header shows. The sliding highlight is a layout animation. */
export function AudienceSwitch({ audience, onChange }: { audience: Audience; onChange: (audience: Audience) => void }) {
  return (
    <DesktopLayoutFeatures>
      <div className="audience-switch" role="group" aria-label="Audience">
        {SEGMENTS.map((segment) => {
          const active = audience === segment.value
          return (
            <button key={segment.value} className="audience-segment" type="button" aria-pressed={active} onClick={() => onChange(segment.value)}>
              {active && <m.span className="audience-indicator" layoutId="audience-indicator" transition={HEADER_SPRING} aria-hidden="true" />}
              <span className="audience-label">{segment.label}</span>
            </button>
          )
        })}
      </div>
    </DesktopLayoutFeatures>
  )
}
