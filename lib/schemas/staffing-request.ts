import { z } from 'zod'
import { DURATION_UNITS, ROLES, SECTORS, TOWNS, VACANCY_WORK_TYPES } from '@/lib/options'
import { ALWAYS, checkbox, choice, clean, ghanaPhone, optionalAmount, optionalDate, optionalEmail, optionalText, optionalTime, requiredText, requireNotPast, requireOtherDetail, wholeNumber } from '@/lib/schemas/shared'

/**
 * Hire staff ("staffing brief"). Step 1 is the need, step 2 the contact details;
 * `staffingRequestSchema` is both together and is what the server should check.
 */
const needShape = {
  arrangement: choice(VACANCY_WORK_TYPES, 'Choose temporary staff or permanent hire'),
  role: choice(ROLES, 'Choose a role'),
  role_other: optionalText(80),
  workers: wholeNumber('Enter how many people you need, from 1 to 200').pipe(z.number().min(1, 'Enter how many people you need, from 1 to 200').max(200, 'Enter how many people you need, from 1 to 200')),
  town: choice(TOWNS, 'Choose a location'),
  town_other: optionalText(80),
  area: optionalText(120),
  start_date: optionalDate('Enter a real start date'),
  start_tba: checkbox(),
  // Temporary staff
  shift_start: optionalTime('Enter a real start time'),
  shift_end: optionalTime('Enter a real end time'),
  shift_tba: checkbox(),
  duration: z.preprocess(clean, wholeNumber('Enter how long you need them for').pipe(z.number().min(1, 'Enter how long you need them for')).optional()),
  duration_unit: z.preprocess((value) => value ?? 'shifts', z.enum(DURATION_UNITS)),
  duration_tba: checkbox(),
  pay_rate: optionalAmount('Pay must be a number, like 120'),
  // Permanent hire
  salary_from: optionalAmount('Salary must be a number, like 2500'),
  salary_to: optionalAmount('Salary must be a number, like 3200'),
  salary_tba: checkbox(),
  pattern: optionalText(200),
  pattern_tba: checkbox(),
}

const contactShape = {
  company: requiredText('Enter your business name', { max: 120 }),
  contact_name: requiredText('Enter your name', { min: 2, max: 80, minMessage: 'Name must be 2 characters or more' }),
  phone: ghanaPhone(),
  email: optionalEmail(),
  sector: z.preprocess((value) => value ?? 'Hospitality', z.enum(SECTORS, { error: 'Choose a sector' })),
  sector_other: optionalText(80),
  notes: optionalText(1000),
}

/** Field names asked in step 1 (the staffing need). */
export const STAFFING_NEED_FIELDS: readonly string[] = Object.keys(needShape)

type Need = z.output<z.ZodObject<typeof needShape>>
type Contact = z.output<z.ZodObject<typeof contactShape>>

function needRules(data: Need, ctx: z.RefinementCtx) {
  requireOtherDetail(ctx, data.role, data.role_other, 'role_other', 'Describe the role')
  requireOtherDetail(ctx, data.town, data.town_other, 'town_other', 'Enter your town')
  if (!data.start_tba) {
    if (!data.start_date) ctx.addIssue({ code: 'custom', path: ['start_date'], message: 'Enter a start date, or tick To be agreed' })
    else requireNotPast(ctx, data.start_date, 'start_date', 'Start date must be today or in the future')
  }
  if (data.arrangement === 'temporary') {
    if (!data.shift_tba) {
      if (!data.shift_start) ctx.addIssue({ code: 'custom', path: ['shift_start'], message: 'Enter a start time, or tick To be agreed' })
      if (!data.shift_end) ctx.addIssue({ code: 'custom', path: ['shift_end'], message: 'Enter an end time, or tick To be agreed' })
      if (data.shift_start && data.shift_end && data.shift_end <= data.shift_start) {
        ctx.addIssue({ code: 'custom', path: ['shift_end'], message: 'The end time must be after the start time (or tick To be agreed for overnight details)' })
      }
    }
    if (!data.duration_tba && data.duration === undefined) ctx.addIssue({ code: 'custom', path: ['duration'], message: 'Enter how long you need them for, or tick To be agreed' })
  }
  if (data.arrangement === 'permanent') {
    if (!data.salary_tba) {
      if (data.salary_from === undefined) ctx.addIssue({ code: 'custom', path: ['salary_from'], message: 'Enter the lowest monthly salary, or tick To be agreed' })
      if (data.salary_to === undefined) ctx.addIssue({ code: 'custom', path: ['salary_to'], message: 'Enter the highest monthly salary, or tick To be agreed' })
      if (data.salary_from !== undefined && data.salary_to !== undefined && data.salary_to < data.salary_from) {
        ctx.addIssue({ code: 'custom', path: ['salary_to'], message: '"To" must be the same as or higher than "From"' })
      }
    }
    if (!data.pattern_tba && !data.pattern) ctx.addIssue({ code: 'custom', path: ['pattern'], message: 'Enter the working pattern, or tick To be agreed' })
  }
}

function contactRules(data: Contact, ctx: z.RefinementCtx) {
  requireOtherDetail(ctx, data.sector, data.sector_other, 'sector_other', 'Enter your sector')
}

export const staffingNeedSchema = z.object(needShape).superRefine(needRules, ALWAYS)
export const staffingContactSchema = z.object(contactShape).superRefine(contactRules, ALWAYS)
export const staffingRequestSchema = z.object({ ...needShape, ...contactShape }).superRefine((data, ctx) => {
  needRules(data, ctx)
  contactRules(data, ctx)
}, ALWAYS)

export type StaffingRequestInput = z.input<typeof staffingRequestSchema>
export type StaffingRequest = z.output<typeof staffingRequestSchema>
