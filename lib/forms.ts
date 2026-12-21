import type { ZodError } from 'zod'

/** Field name → first error message for that field. */
export type FieldErrors = Record<string, string>

/**
 * Reads a form into a plain object for schema validation: one string per field,
 * or string[] when a name appears more than once (checkbox groups). Files and
 * disabled controls are left out, as FormData does.
 */
export function readFormValues(form: HTMLFormElement): Record<string, string | string[]> {
  const values: Record<string, string | string[]> = {}
  for (const [name, value] of new FormData(form)) {
    if (typeof value !== 'string') continue
    const existing = values[name]
    values[name] = existing === undefined ? value : Array.isArray(existing) ? [...existing, value] : [existing, value]
  }
  return values
}

/** Keeps the first message per top-level field. */
export function toFieldErrors(error: ZodError): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const name = String(issue.path[0] ?? '')
    if (name && !(name in errors)) errors[name] = issue.message
  }
  return errors
}
