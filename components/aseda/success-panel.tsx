'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { CopyButton } from '@/components/aseda/copy-button'

/** Replaces a form after the server accepts it. Shows the reference with a Copy button. */
export function SuccessPanel({ title, reference, children }: { title: string; reference: string; children?: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section className="success-panel" aria-labelledby="success-title">
      <h2 id="success-title" ref={headingRef} tabIndex={-1}>{title}</h2>
      <div className="success-reference">
        <p>Your reference <strong className="tabular-nums">{reference}</strong></p>
        <CopyButton text={reference} label="Copy reference" />
      </div>
      {children}
    </section>
  )
}
