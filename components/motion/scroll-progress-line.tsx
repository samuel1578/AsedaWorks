'use client'

import { motion, type MotionValue } from 'motion/react'

/**
 * Decorative progress line filled by a 0–1 scroll value: vertical on the left edge on
 * small screens, horizontal along the top on wider ones (CSS picks which shows).
 */
export function ScrollProgressLine({ progress, reduceMotion }: { progress: MotionValue<number>; reduceMotion: boolean }) {
  const filled = reduceMotion ? 1 : progress
  return (
    <>
      <span className="steps-line steps-line-v" aria-hidden="true"><motion.span className="steps-line-fill" style={{ scaleY: filled }} /></span>
      <span className="steps-line steps-line-h" aria-hidden="true"><motion.span className="steps-line-fill" style={{ scaleX: filled }} /></span>
    </>
  )
}
