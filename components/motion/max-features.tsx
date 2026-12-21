'use client'

import { LazyMotion } from 'motion/react'
import type { ReactNode } from 'react'

const loadDomMax = () => import('@/lib/motion-features').then((module) => module.default)

/**
 * Adds drag and layout animations (domMax) for its subtree, fetched in a separate chunk
 * the first time this mounts. Everything else uses the domAnimation bundle from <Providers>.
 */
export function MaxFeatures({ children }: { children: ReactNode }) {
  return <LazyMotion features={loadDomMax} strict>{children}</LazyMotion>
}
