import { z } from 'zod'
import { TOWNS } from '@/lib/options'
import { ALWAYS, checkbox, choice, consent, ghanaPhone, optionalText, requiredText, requireOtherDetail } from '@/lib/schemas/shared'

/** Apply for a vacancy. The CV file is checked separately (type and size) by CvFileInput and the upload handler. */
export const applicationSchema = z
  .object({
    full_name: requiredText('Enter your full name', { min: 2, max: 80, minMessage: 'Full name must be 2 characters or more' }),
    phone: ghanaPhone(),
    town: choice(TOWNS, 'Choose the town you live in'),
    town_other: optionalText(80),
    experience: requiredText('Tell us about your relevant experience', { min: 20, max: 1000, minMessage: 'Relevant experience must be 20 characters or more' }),
    consent: consent('Tick the box to agree to how we use your details'),
    future_contact: checkbox(),
  })
  .superRefine((data, ctx) => {
    requireOtherDetail(ctx, data.town, data.town_other, 'town_other', 'Enter the town you live in')
  }, ALWAYS)

export type ApplicationInput = z.input<typeof applicationSchema>
export type Application = z.output<typeof applicationSchema>
