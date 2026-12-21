'use client'

import { MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/components/theme/theme-provider'

/** App-wide client context: theme, and Motion set to honour the reduced-motion setting. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  )
}
