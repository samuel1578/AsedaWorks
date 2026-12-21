'use client'

import { useState, type FormEvent } from 'react'
import { ErrorSummary, FieldError, SubmissionStatus } from '@/components/aseda/form-errors'
import { SuccessPanel } from '@/components/aseda/success-panel'
import { useFormErrors } from '@/hooks/use-form-errors'
import { useSubmission } from '@/hooks/use-submission'
import { ENQUIRY_TOPICS } from '@/lib/options'
import { enquirySchema } from '@/lib/schemas/enquiry'
import { submitEnquiry } from '@/lib/submissions'

export function ContactForm() {
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [messageLength, setMessageLength] = useState(0)
  const { errors, summary, summaryRef, validate, fieldProps } = useFormErrors()
  const { state, submit, isSubmitting } = useSubmission(submitEnquiry)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = validate(enquirySchema, event.currentTarget)
    if (data) void submit(data)
  }

  if (state.status === 'success') {
    return <SuccessPanel title="Message sent" reference={state.result.reference}><p>Thanks for getting in touch. We&apos;ll reply by phone, WhatsApp or email.</p></SuccessPanel>
  }

  return (
    <form className="form-shell" noValidate onSubmit={onSubmit}>
      <div className="form-not-live"><strong>Enquiries aren&apos;t connected yet</strong><p>This preview doesn&apos;t send or store your message.</p></div>
      <ErrorSummary items={summary} summaryRef={summaryRef} />
      <div className="form-group">
        <div className="form-field"><label htmlFor="enquiry-name">Your name</label><FieldError fieldId="enquiry-name" message={errors.name} /><input id="enquiry-name" name="name" autoComplete="name" minLength={2} maxLength={80} required {...fieldProps('name', 'enquiry-name')} /></div>
        <div className="form-field"><label htmlFor="enquiry-phone">Mobile number (optional)</label><FieldError fieldId="enquiry-phone" message={errors.phone} /><input id="enquiry-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" value={phone} onChange={(event) => setPhone(event.target.value)} required={!email} {...fieldProps('phone', 'enquiry-phone', 'contact-method-help')} /><p id="contact-method-help" className="form-help">Give a mobile number or an email so we can reply.</p></div>
        <div className="form-field"><label htmlFor="enquiry-email">Email (optional)</label><FieldError fieldId="enquiry-email" message={errors.email} /><input id="enquiry-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required={!phone} {...fieldProps('email', 'enquiry-email', 'contact-method-help')} /></div>
        <div className="form-field"><label htmlFor="enquiry-topic">Topic</label><FieldError fieldId="enquiry-topic" message={errors.topic} /><select id="enquiry-topic" name="topic" required defaultValue="" {...fieldProps('topic', 'enquiry-topic')}><option value="" disabled>Choose a topic</option>{ENQUIRY_TOPICS.map((topic) => <option key={topic}>{topic}</option>)}</select></div>
        <div className="form-field"><label htmlFor="enquiry-message">Message</label><FieldError fieldId="enquiry-message" message={errors.message} /><textarea id="enquiry-message" name="message" minLength={10} maxLength={1500} required onChange={(event) => setMessageLength(event.target.value.length)} {...fieldProps('message', 'enquiry-message', 'message-length')} /><output id="message-length" className="form-help">{messageLength} / 1,500 characters</output></div>
      </div>
      <button className="btn btn-primary" type="submit" disabled={isSubmitting} aria-describedby="enquiry-form-note enquiry-status">Send enquiry</button>
      <SubmissionStatus state={state} id="enquiry-status" />
      <p id="enquiry-form-note" className="form-help">This form is a preview only and will not submit.</p>
    </form>
  )
}
