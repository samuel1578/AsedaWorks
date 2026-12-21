'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { fadeUp, revealContainer, VIEWPORT_ONCE } from '@/lib/motion'

/** Fades its RevealItem children up 24px, 80ms apart, the first time 30% of it is on screen. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={revealContainer} initial="hidden" whileInView="show" viewport={VIEWPORT_ONCE}>{children}</motion.div>
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={fadeUp}>{children}</motion.div>
}
