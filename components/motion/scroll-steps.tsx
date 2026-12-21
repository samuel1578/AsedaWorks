'use client'

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { ScrollProgressLine } from '@/components/motion/scroll-progress-line'

export type Step = { title: string; body: string }

function StepMarker({ progress, at, reduceMotion }: { progress: MotionValue<number>; at: number; reduceMotion: boolean }) {
  const opacity = useTransform(progress, [Math.max(0, at - 0.06), at + 0.001], [0, 1])
  return <span className="step-marker" aria-hidden="true"><motion.span className="step-marker-fill" style={{ opacity: reduceMotion ? 1 : opacity }} /></span>
}

/**
 * The "how we work" steps with a scroll-linked progress line. Each step's marker fills
 * with the accent colour when the line reaches it; the text itself stays at full contrast.
 */
export function ScrollSteps({ steps }: { steps: readonly Step[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.5'] })

  return (
    <div className="steps steps-progress" ref={ref}>
      <ScrollProgressLine progress={scrollYProgress} reduceMotion={reduceMotion} />
      {steps.map((step, index) => (
        <article className="step" key={step.title}>
          <StepMarker progress={scrollYProgress} at={index / steps.length} reduceMotion={reduceMotion} />
          <p className="step-number">{index + 1}</p>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
        </article>
      ))}
    </div>
  )
}
