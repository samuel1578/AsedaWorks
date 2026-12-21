'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ZodType } from 'zod'
import { readFormValues, toFieldErrors, type FieldErrors } from '@/lib/forms'

export type ErrorSummaryItem = { name: string; message: string; targetId?: string }

/** Errors in the order their fields appear on the page, each pointing at the control to focus. */
function summarise(form: HTMLFormElement, errors: FieldErrors): ErrorSummaryItem[] {
  const items = Object.entries(errors).map(([name, message]) => {
    const target = form.querySelector<HTMLElement>(`[name="${CSS.escape(name)}"]:not([type="hidden"])`)
    return { name, message, target }
  })
  items.sort((a, b) => {
    if (!a.target || !b.target) return a.target ? -1 : b.target ? 1 : 0
    return a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  })
  return items.map(({ name, message, target }) => ({ name, message, targetId: target?.id || undefined }))
}

/**
 * Client-side validation with a Zod schema (forms use `noValidate`).
 * `validate()` returns parsed data, or null after showing the error summary
 * (focused) and inline errors. Use `fieldProps(name, id)` on each control.
 */
export function useFormErrors() {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [summary, setSummary] = useState<ErrorSummaryItem[]>([])
  const [attempt, setAttempt] = useState(0)
  const summaryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (attempt > 0) summaryRef.current?.focus()
  }, [attempt])

  const validate = useCallback(<T,>(schema: ZodType<T>, form: HTMLFormElement): T | null => {
    const result = schema.safeParse(readFormValues(form))
    if (result.success) {
      setErrors({})
      setSummary([])
      return result.data
    }
    const fieldErrors = toFieldErrors(result.error)
    setErrors(fieldErrors)
    setSummary(summarise(form, fieldErrors))
    setAttempt((count) => count + 1)
    return null
  }, [])

  const clear = useCallback(() => {
    setErrors({})
    setSummary([])
  }, [])

  /** aria-invalid and aria-describedby (help text ids first, then the error) for a control. */
  const fieldProps = useCallback((name: string, id: string, ...describedBy: (string | undefined)[]) => {
    const ids = [...describedBy, errors[name] ? errorId(id) : undefined].filter(Boolean)
    return { 'aria-invalid': errors[name] ? true : undefined, 'aria-describedby': ids.length ? ids.join(' ') : undefined } as const
  }, [errors])

  /** For a fieldset of radios or checkboxes: links the group's error without marking the fieldset invalid. */
  const groupProps = useCallback((name: string, firstOptionId: string, ...describedBy: (string | undefined)[]) => {
    const ids = [...describedBy, errors[name] ? errorId(firstOptionId) : undefined].filter(Boolean)
    return { 'aria-describedby': ids.length ? ids.join(' ') : undefined } as const
  }, [errors])

  return { errors, summary, summaryRef, validate, clear, fieldProps, groupProps, hasErrors: summary.length > 0 }
}

export function errorId(fieldId: string) {
  return `${fieldId}-error`
}
