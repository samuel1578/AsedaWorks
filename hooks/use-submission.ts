'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { SubmitFailureReason, SubmitOptions, SubmitResult, SubmitSuccess } from '@/lib/submissions'

export type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; result: SubmitSuccess }
  | { status: 'error'; reason: SubmitFailureReason }

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Submission lifecycle for one form: idle → submitting → success | error.
 * - One idempotency key per form visit, made on mount and reused for retries, so a
 *   double-tap or retry after a timeout can't create a duplicate on the server.
 * - `submit` is ignored while a request is in flight; disable the button with `isSubmitting`.
 * - Nothing here touches the inputs, so an error keeps everything the person typed.
 */
export function useSubmission<P>(submit: (payload: P, options: SubmitOptions) => Promise<SubmitResult>) {
  const [state, setState] = useState<SubmissionState>({ status: 'idle' })
  const keyRef = useRef('')
  const inFlight = useRef(false)

  useEffect(() => {
    if (!keyRef.current) keyRef.current = createIdempotencyKey()
  }, [])

  const run = useCallback(async (payload: P) => {
    if (inFlight.current) return
    inFlight.current = true
    if (!keyRef.current) keyRef.current = createIdempotencyKey()
    setState({ status: 'submitting' })
    try {
      const result = await submit(payload, { idempotencyKey: keyRef.current })
      setState(result.ok ? { status: 'success', result } : { status: 'error', reason: result.reason })
    } catch {
      setState({ status: 'error', reason: 'network' })
    } finally {
      inFlight.current = false
    }
  }, [submit])

  return { state, submit: run, isSubmitting: state.status === 'submitting' }
}
