'use client'

import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { ThemeProvider } from '@/components/theme/theme-provider'

/**
 * App-wide client context: theme, and Motion with only the domAnimation features loaded
 * up front (`strict` makes any full `motion.*` component throw; use `m.*`). Drag and layout
 * features load on demand through <MaxFeatures>. Reduced-motion users get opacity only.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  )
}
