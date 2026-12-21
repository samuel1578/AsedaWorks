import type { Transition, Variants } from 'motion/react'

/**
 * Shared motion constants and variants. Safe to import from Server Components
 * (types only from motion/react). Reduced motion is handled by
 * <MotionConfig reducedMotion="user"> (transforms off, opacity kept) and by the
 * prefers-reduced-motion rules in globals.css for the CSS-driven hero.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const
export const DURATION = { fast: 0.2, base: 0.5, slow: 0.7 } as const
export const STAGGER = { tight: 0.04, base: 0.08 } as const
export const SCROLL_FLOAT_THRESHOLD = 80

export const SPRING = { type: 'spring', stiffness: 120, damping: 20, mass: 1 } as const satisfies Transition
export const SHEET_SPRING = { type: 'spring', stiffness: 380, damping: 38, mass: 1 } as const satisfies Transition
export const HEADER_SPRING = { type: 'spring', stiffness: 260, damping: 30, mass: 1 } as const satisfies Transition

export const VIEWPORT_ONCE = { once: true, amount: 0.3 } as const

/** Parent for a group that fades up, children 80ms apart. */
export const revealContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER.base } },
}

/** Fade up 24px. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
}

/** Mobile menu: links 40ms apart. */
export const sheetList: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER.tight, delayChildren: 0.08 } },
}

export const sheetItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.fast + 0.1, ease: EASE_OUT } },
}

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DURATION.fast } },
}

/** CSS cubic-bezier() for EASE_OUT. */
export const CSS_EASE_OUT = `cubic-bezier(${EASE_OUT.join(', ')})`

/**
 * Turns a spring into a CSS `linear()` easing plus duration, so CSS animations that must
 * run before hydration (the hero) can use the same spring as Motion.
 */
export function springToCss({ stiffness, damping, mass }: { stiffness: number; damping: number; mass: number }, samples = 32) {
  const dt = 1 / 240
  let position = 0
  let velocity = 0
  let time = 0
  const points: { t: number; p: number }[] = [{ t: 0, p: 0 }]
  // Simulate from 0 → 1 until settled (or 2s).
  while (time < 2) {
    const force = -stiffness * (position - 1) - damping * velocity
    velocity += (force / mass) * dt
    position += velocity * dt
    time += dt
    points.push({ t: time, p: position })
    if (Math.abs(position - 1) < 0.001 && Math.abs(velocity) < 0.01) break
  }
  const duration = time
  const step = Math.max(1, Math.floor(points.length / samples))
  const stops = points.filter((_, index) => index % step === 0).map(({ t, p }) => `${p.toFixed(3)} ${((t / duration) * 100).toFixed(1)}%`)
  stops.push('1 100%')
  return { easing: `linear(${stops.join(', ')})`, durationMs: Math.round(duration * 1000) }
}

export const SPRING_CSS = springToCss(SPRING)
