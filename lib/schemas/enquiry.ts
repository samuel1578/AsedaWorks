import { z } from 'zod'
import { ENQUIRY_TOPICS } from '@/lib/options'
import { ALWAYS, choice, optionalEmail, optionalGhanaPhone, requiredText } from '@/lib/schemas/shared'

/** Contact page enquiry. A mobile number or an email is needed so we can reply. */
export const enquirySchema = z
  .object({
    name: requiredText('Enter your name', { min: 2, max: 80, minMessage: 'Name must be 2 characters or more' }),
    phone: optionalGhanaPhone(),
    email: optionalEmail(),
    topic: choice(ENQUIRY_TOPICS, 'Choose a topic'),
    message: requiredText('Enter your message', { min: 10, max: 1500, minMessage: 'Message must be 10 characters or more' }),
  })
  .superRefine((data, ctx) => {
    if (!data.phone && !data.email) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a mobile number or an email so we can reply' })
  }, ALWAYS)

export type EnquiryInput = z.input<typeof enquirySchema>
export type Enquiry = z.output<typeof enquirySchema>
