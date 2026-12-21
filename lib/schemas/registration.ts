import { z } from 'zod'
import { DAYS, ROLES, SHIFTS, TOWNS, WORK_TYPE_VALUES } from '@/lib/options'
import { ALWAYS, checkbox, choice, choices, consent, ghanaPhone, optionalDate, optionalText, requiredText, requireNotPast, requireOtherDetail } from '@/lib/schemas/shared'

/** Register for future work. */
export const registrationSchema = z
  .object({
    full_name: requiredText('Enter your full name', { min: 2, max: 80, minMessage: 'Full name must be 2 characters or more' }),
    phone: ghanaPhone(),
    town: choice(TOWNS, 'Choose the town you live in'),
    town_other: optionalText(80),
    roles: choices(ROLES, { min: 1, message: 'Choose at least one role' }),
    other_role: optionalText(80),
    locations: choices(TOWNS, { min: 1, message: 'Choose at least one place you can work' }),
    other_location: optionalText(80),
    work_type: choice(WORK_TYPE_VALUES, 'Choose the type of work you want'),
    days: choices(DAYS),
    shifts: choices(SHIFTS),
    start: optionalDate('Enter a real start date'),
    immediate: checkbox(),
    experience: optionalText(1000),
    consent: consent('Tick the box to agree to how we use your details'),
  })
  .superRefine((data, ctx) => {
    requireOtherDetail(ctx, data.town, data.town_other, 'town_other', 'Enter the town you live in')
    requireOtherDetail(ctx, data.roles, data.other_role, 'other_role', 'Enter the other role')
    requireOtherDetail(ctx, data.locations, data.other_location, 'other_location', 'Enter the other location')
    if (!data.immediate) requireNotPast(ctx, data.start, 'start', 'Start date must be today or in the future')
  }, ALWAYS)

export type RegistrationInput = z.input<typeof registrationSchema>
export type Registration = z.output<typeof registrationSchema>
