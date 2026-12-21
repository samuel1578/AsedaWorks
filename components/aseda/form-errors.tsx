'use client'

import type { MouseEvent, RefObject } from 'react'
import { errorId, type ErrorSummaryItem } from '@/hooks/use-form-errors'
import type { SubmissionState } from '@/hooks/use-submission'
import type { SubmitFailureReason } from '@/lib/submissions'

/** Shown at the top of a form after a failed attempt. Focused so screen readers announce it. */
export function ErrorSummary({ items, summaryRef, id = 'error-summary' }: { items: ErrorSummaryItem[]; summaryRef: RefObject<HTMLDivElement | null>; id?: string }) {
  if (items.length === 0) return null

  function goToField(event: MouseEvent<HTMLAnchorElement>, targetId: string) {
    const target = document.getElementById(targetId)
    if (!target) return
    event.preventDefault()
    target.focus()
    target.scrollIntoView({ block: 'center' })
  }

  return (
    <div className="error-summary" ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="error-summary-title">There is a problem</h2>
      <ul className="error-summary-list">
        {items.map((item) => <li key={item.name}>{item.targetId ? <a href={`#${item.targetId}`} onClick={(event) => goToField(event, item.targetId!)}>{item.message}</a> : item.message}</li>)}
      </ul>
    </div>
  )
}

/** Inline error under a field. `fieldId` is the control's id (or the group's first control). */
export function FieldError({ fieldId, message }: { fieldId: string; message?: string }) {
  if (!message) return null
  return <p id={errorId(fieldId)} className="field-error"><span className="sr-only">Error: </span>{message}</p>
}

const failureMessages: Record<SubmitFailureReason, string> = {
  not_connected: 'This preview isn’t connected yet, so nothing was sent. Your answers are still here.',
  network: 'We couldn’t send this. Check your connection and try again. Your answers are still here.',
  invalid: 'Some answers need checking. Correct them and try again.',
  rate_limited: 'Too many attempts. Wait a minute, then try again. Your answers are still here.',
  server: 'Something went wrong on our side. Try again in a few minutes. Your answers are still here.',
}

/** Polite status next to the submit button: "Sending…" or why it failed. */
export function SubmissionStatus({ state, id }: { state: SubmissionState; id: string }) {
  return (
    <div id={id} aria-live="polite">
      {state.status === 'submitting' && <p className="form-help">Sending…</p>}
      {state.status === 'error' && <p className="form-error">{failureMessages[state.reason]}</p>}
    </div>
  )
}
