'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { CvFileInput } from '@/components/aseda/cv-file-input'
import { ErrorSummary, FieldError, SubmissionStatus } from '@/components/aseda/form-errors'
import { SuccessPanel } from '@/components/aseda/success-panel'
import { useFormErrors } from '@/hooks/use-form-errors'
import { useSubmission } from '@/hooks/use-submission'
import { isOther, TOWNS } from '@/lib/options'
import { applicationSchema } from '@/lib/schemas/application'
import { submitApplication } from '@/lib/submissions'

function chosenFile(form: HTMLFormElement, name: string) {
  const value = new FormData(form).get(name)
  return value instanceof File && value.size > 0 ? value : undefined
}

export function ApplicationForm({ slug, title, town, reference }: { slug: string; title: string; town: string; reference: string }) {
  const [selectedTown, setSelectedTown] = useState('')
  const [experienceLength, setExperienceLength] = useState(0)
  const { errors, summary, summaryRef, validate, fieldProps } = useFormErrors()
  const { state, submit, isSubmitting } = useSubmission(submitApplication)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = validate(applicationSchema, form)
    if (data) void submit({ ...data, vacancySlug: slug, cv: chosenFile(form, 'cv') })
  }

  return (
    <div className="container">
      <section className="page-hero form-shell">
        <Link className="back-link" href={`/find-work/${slug}`}>← Back to role</Link>
        <p className="index-label">Application</p><h1>Apply for {title}</h1>
        <div className="notice"><p><strong>{title}</strong> · {town} · Ref {reference}</p></div>
        <p className="lead role-intro">This takes about two minutes. A CV is optional.</p>
      </section>
      {state.status === 'success' ? (
        <div className="form-shell page-content"><SuccessPanel title="Application sent" reference={state.result.reference}><p>Thank you. We&apos;ll call or WhatsApp you if you&apos;re shortlisted for {title}.</p><Link className="btn-text" href="/find-work">See other vacancies <span aria-hidden="true">→</span></Link></SuccessPanel></div>
      ) : (
        <form className="form-shell page-content" noValidate onSubmit={onSubmit}>
          <div className="form-not-live"><strong>Applications aren&apos;t connected yet</strong><p>This preview doesn&apos;t send or store personal information. The application form will be activated when secure processing is configured.</p></div>
          <ErrorSummary items={summary} summaryRef={summaryRef} />
          <div className="form-group">
            <div className="form-field"><label htmlFor="full-name">Full name</label><FieldError fieldId="full-name" message={errors.full_name} /><input id="full-name" name="full_name" autoComplete="name" minLength={2} maxLength={80} required {...fieldProps('full_name', 'full-name')} /></div>
            <div className="form-field"><label htmlFor="phone">Mobile number</label><FieldError fieldId="phone" message={errors.phone} /><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" maxLength={20} required {...fieldProps('phone', 'phone', 'phone-help')} /><p id="phone-help" className="form-help">We&apos;ll call or WhatsApp you on this number.</p></div>
            <div className="form-field"><label htmlFor="town">Town you live in</label><FieldError fieldId="town" message={errors.town} /><select id="town" name="town" required value={selectedTown} onChange={(event) => setSelectedTown(event.target.value)} {...fieldProps('town', 'town')}><option value="">Choose a town</option>{TOWNS.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="form-field" hidden={!isOther(selectedTown)}><label htmlFor="town-other">Your town</label><FieldError fieldId="town-other" message={errors.town_other} /><input id="town-other" name="town_other" required={isOther(selectedTown)} disabled={!isOther(selectedTown)} {...fieldProps('town_other', 'town-other')} /></div>
            <div className="form-field"><label htmlFor="experience">Relevant experience</label><FieldError fieldId="experience" message={errors.experience} /><textarea id="experience" name="experience" minLength={20} maxLength={1000} required onChange={(event) => setExperienceLength(event.target.value.length)} {...fieldProps('experience', 'experience', 'experience-help', 'experience-count')} /><output id="experience-count" className="form-count" htmlFor="experience" aria-live="off">{experienceLength} / 1,000</output><p id="experience-help" className="form-help">Where have you worked, in what role, and for how long? A few lines is enough.</p></div>
            <CvFileInput id="application-cv" />
            <div className="consent-choice"><FieldError fieldId="application-consent" message={errors.consent} /><label htmlFor="application-consent"><input id="application-consent" name="consent" type="checkbox" required {...fieldProps('consent', 'application-consent')} />I agree that AsedaWorks may use these details to assess me for this role.</label><Link href="/privacy">How we use your information</Link></div>
            <label className="choice consent-choice"><input type="checkbox" name="future_contact" /><span>Also contact me about other suitable roles in future.</span></label>
          </div>
          <button className="btn btn-primary" type="submit" disabled={isSubmitting} aria-describedby="apply-form-note apply-status">Send application</button>
          <SubmissionStatus state={state} id="apply-status" />
          <p id="apply-form-note" className="form-help">This preview doesn&apos;t send or store your application.</p>
        </form>
      )}
    </div>
  )
}
