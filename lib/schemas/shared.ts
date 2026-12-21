import { z } from 'zod'
import { normaliseGhanaPhone, todayInAccra } from '@/lib/format'
import { OTHER } from '@/lib/options'

/**
 * Field builders shared by every form schema. Input is the raw form payload
 * (strings from FormData, string[] for checkbox groups), so the same schemas
 * work in the browser and on the server.
 */

/** Trims strings and turns blank strings into undefined. */
export const clean = (value: unknown) => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed === '' ? undefined : trimmed
}

export const requiredText = (message: string, { min = 1, max = 200, minMessage, maxMessage }: { min?: number; max?: number; minMessage?: string; maxMessage?: string } = {}) =>
  z.preprocess(clean, z.string({ error: message }).min(min, minMessage ?? message).max(max, maxMessage ?? `Use ${max.toLocaleString('en-GB')} characters or fewer`))

export const optionalText = (max = 200, maxMessage?: string) =>
  z.preprocess(clean, z.string().max(max, maxMessage ?? `Use ${max.toLocaleString('en-GB')} characters or fewer`).optional())

const phone = (missingMessage: string) =>
  z.string({ error: missingMessage }).transform((value, ctx) => {
    const e164 = normaliseGhanaPhone(value)
    if (!e164) {
      ctx.addIssue({ code: 'custom', message: 'Enter a Ghana mobile number, like 024 123 4567' })
      return z.NEVER
    }
    return e164
  })

/** Required Ghana number, normalised to +233XXXXXXXXX. */
export const ghanaPhone = (missingMessage = 'Enter your mobile number') => z.preprocess(clean, phone(missingMessage))
export const optionalGhanaPhone = () => z.preprocess(clean, phone('Enter your mobile number').optional())

export const optionalEmail = () =>
  z.preprocess(clean, z.email({ error: 'Enter an email address like name@example.com' }).max(254, 'Use 254 characters or fewer').optional())

/** "on" / "true" / true → true; anything else → false. */
export const checkbox = () => z.preprocess((value) => value === 'on' || value === 'true' || value === true, z.boolean())

export const consent = (message: string) =>
  z.preprocess((value) => value === 'on' || value === 'true' || value === true, z.literal(true, { error: message }))

/** One value from a fixed list. Blank → the "missing" message. */
export const choice = <T extends readonly [string, ...string[]]>(options: T, message: string) =>
  z.preprocess(clean, z.enum(options, { error: message }))

/** Checkbox group: accepts a single string or an array, always outputs an array. */
export const choices = <T extends readonly [string, ...string[]]>(options: T, { min = 0, message = 'Choose at least one option' }: { min?: number; message?: string } = {}) =>
  z.preprocess(
    (value) => (value == null ? [] : Array.isArray(value) ? value : [value]),
    z.array(z.enum(options, { error: message })).min(min, message),
  )

/** Whole number from a text input. Blank or non-numeric → message. */
export const wholeNumber = (message: string) =>
  z.preprocess((value) => {
    const cleaned = clean(value)
    return cleaned === undefined ? undefined : Number(cleaned)
  }, z.number({ error: message }).int(message))

export const optionalAmount = (message: string) =>
  z.preprocess((value) => {
    const cleaned = clean(value)
    return cleaned === undefined ? undefined : Number(cleaned)
  }, z.number({ error: message }).min(0, message).optional())

export const optionalDate = (message = 'Enter a real date') => z.preprocess(clean, z.iso.date({ error: message }).optional())
export const optionalTime = (message = 'Enter a real time') => z.preprocess(clean, z.iso.time({ error: message, precision: -1 }).optional())

/**
 * Pass as the second argument to `.superRefine()` so cross-field rules run even when a
 * single field already failed: the person sees every problem at once. Rules must
 * therefore cope with fields that are undefined.
 */
export const ALWAYS = { when: () => true } as const

type Ctx = z.RefinementCtx

/** When a choice (or any choice in a group) is "Other", its detail field is required. */
export function requireOtherDetail(ctx: Ctx, value: string | readonly string[] | undefined, detail: string | undefined, path: string, message: string) {
  const choseOther = Array.isArray(value) ? value.includes(OTHER) : value === OTHER
  if (choseOther && !detail) ctx.addIssue({ code: 'custom', path: [path], message })
}

export function requireNotPast(ctx: Ctx, value: string | undefined, path: string, message: string) {
  if (value && value < todayInAccra()) ctx.addIssue({ code: 'custom', path: [path], message })
}
