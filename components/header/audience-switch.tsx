'use client'

import { motion } from 'motion/react'
import type { Audience } from '@/hooks/use-audience'
import { HEADER_SPRING } from '@/lib/motion'

const SEGMENTS: { value: Audience; label: string }[] = [
  { value: 'find-work', label: 'Find work' },
  { value: 'hire-staff', label: 'Hire staff' },
]

/** Two-segment switch. Only changes which primary button the header shows. */
export function AudienceSwitch({ audience, onChange }: { audience: Audience; onChange: (audience: Audience) => void }) {
  return (
    <div className="audience-switch" role="group" aria-label="Audience">
      {SEGMENTS.map((segment) => {
        const active = audience === segment.value
        return (
          <button key={segment.value} className="audience-segment" type="button" aria-pressed={active} onClick={() => onChange(segment.value)}>
            {active && <motion.span className="audience-indicator" layoutId="audience-indicator" transition={HEADER_SPRING} aria-hidden="true" />}
            <span className="audience-label">{segment.label}</span>
          </button>
        )
      })}
    </div>
  )
}
